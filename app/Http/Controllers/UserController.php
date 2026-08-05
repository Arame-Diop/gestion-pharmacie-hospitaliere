<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class UserController extends Controller
{
    // L'administrateur de la pharmacie ne gère que les pharmaciens et  caissiers.

    private array $roles = [
        User::ROLE_PHARMACIEN,
        User::ROLE_CAISSIER,
        User::ROLE_ADMIN,
    ];

    public function index()
    {
        $users = User::orderBy('nom')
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
            'password' => ['required', 'confirmed', Password::min(8)],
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
        $data = $request->validate([
            'nom' => ['required', 'string', 'max:255'],
            'prenom' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'role' => ['required', Rule::in($this->roles)],
            'password' => ['nullable', 'confirmed', Password::min(8)],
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

    public function destroy(Request $request, User $user)
    {
        // Empêche l'admin de supprimer son propre compte
        if ($request->user()->id === $user->id) {
            return back()->withErrors(['user' => 'Vous ne pouvez pas supprimer votre propre compte.']);
        }

        $user->delete();

        return redirect()->route('users.index', [], 303)->with('success', 'Utilisateur supprimé.');
    }
}
