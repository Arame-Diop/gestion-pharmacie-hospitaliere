<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class UserController extends Controller
{
    // L'administrateur de la pharmacie ne gère que les pharmaciens et les caissiers.
    // Les comptes médecin et administrateur sont créés en amont par le super administrateur :
    // ils n'apparaissent pas ici et ne peuvent être ni créés, ni modifiés, ni désactivés.

    private array $roles = [
        User::ROLE_PHARMACIEN,
        User::ROLE_CAISSIER,
    ];

    public function index(Request $request)
    {
        // Tous les comptes, actifs et inactifs, sont listés (les actifs d'abord)
        $users = User::whereIn('role', $this->roles)
            ->orderByDesc('actif')
            ->orderBy('nom')
            ->get()
            ->map(fn (User $u) => [
                'id' => $u->id,
                'nom' => $u->nom,
                'prenom' => $u->prenom,
                'email' => $u->email,
                'role' => $u->role,
                'specialite' => $u->specialite,
                'numero_ordre' => $u->numero_ordre,
                'matricule' => $u->matricule,
                'actif' => (bool) $u->actif,
                'est_moi' => $u->id === $request->user()->id,
            ]);

        return Inertia::render('Users/Index', [
            'users' => $users,
            'roles' => $this->roles,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nom' => ['required', 'string', 'max:255'],
            'prenom' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'role' => ['required', Rule::in($this->roles)],
            'password' => ['required', 'confirmed', $this->regleMotDePasse()],
            'specialite' => ['nullable', 'string', 'max:255'],
            'numero_ordre' => ['nullable', 'string', 'max:255'],
            'matricule' => ['nullable', 'string', 'max:255'],
        ]);

        $data['password'] = Hash::make($data['password']);

        User::create($data);

        return redirect()->route('users.index', [], 303)->with('success', 'Utilisateur créé.');
    }

    public function update(Request $request, User $user)
    {
        // Seuls les comptes pharmacien et caissier sont gérés depuis cette page
        if (! in_array($user->role, $this->roles, true)) {
            return back()->withErrors(['user' => 'Ce compte ne peut pas être modifié depuis cette page.']);
        }

        $data = $request->validate([
            'nom' => ['required', 'string', 'max:255'],
            'prenom' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'role' => ['required', Rule::in($this->roles)],
            'password' => ['nullable', 'confirmed', $this->regleMotDePasse()],
            'specialite' => ['nullable', 'string', 'max:255'],
            'numero_ordre' => ['nullable', 'string', 'max:255'],
            'matricule' => ['nullable', 'string', 'max:255'],
        ]);

        // Le mot de passe n'est mis à jour que s'il est renseigné
        if (! empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }

        $user->update($data);

        return redirect()->route('users.index', [], 303)->with('success', 'Utilisateur modifié.');
    }

    // Règle de mot de passe fort : 10 caractères minimum, avec majuscule, minuscule,
    // chiffre et symbole. Le contrôle est fait côté serveur, avec un message en français.
    // Il ne dépend d'aucun service externe, donc fonctionne sur un réseau interne.
    private function regleMotDePasse(): \Closure
    {
        return function (string $attribute, mixed $value, \Closure $fail): void {
            $value = (string) $value;

            $valide = mb_strlen($value) >= 10
                && preg_match('/\p{Ll}/u', $value)
                && preg_match('/\p{Lu}/u', $value)
                && preg_match('/\d/', $value)
                && preg_match('/[^\p{L}\p{N}]/u', $value);

            if (! $valide) {
                $fail('Le mot de passe doit contenir au moins 10 caractères, avec une majuscule, une minuscule, un chiffre et un symbole.');
            }
        };
    }

    // Désactive ou réactive un compte (aucune suppression : l'historique garde son auteur)
    public function basculerActif(Request $request, User $user)
    {
        // Garde-fou 1 : l'administrateur ne peut pas désactiver son propre compte
        if ($request->user()->id === $user->id) {
            return back()->withErrors(['user' => 'Vous ne pouvez pas désactiver votre propre compte.']);
        }

        // Garde-fou 2 : seuls les comptes pharmacien et caissier se désactivent depuis cette page
        if (! in_array($user->role, $this->roles, true)) {
            return back()->withErrors(['user' => 'Ce compte ne peut pas être désactivé depuis cette page.']);
        }

        $user->update(['actif' => ! $user->actif]);

        // Un compte désactivé est déconnecté immédiatement (sessions stockées en base)
        if (! $user->actif
            && config('session.driver') === 'database'
            && Schema::hasTable(config('session.table', 'sessions'))) {
            DB::table(config('session.table', 'sessions'))->where('user_id', $user->id)->delete();
        }

        return redirect()->route('users.index', [], 303)->with(
            'success',
            $user->actif ? 'Compte réactivé.' : 'Compte désactivé.'
        );
    }
}
