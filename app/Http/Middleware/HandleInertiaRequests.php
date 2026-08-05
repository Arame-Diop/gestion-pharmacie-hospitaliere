<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id'     => $user->id,
                    'nom'    => $user->nom,
                    'prenom' => $user->prenom,
                    'name'   => $user->prenom . ' ' . $user->nom,
                    'email'  => $user->email,
                    'role'   => $user->role,
                ] : null,
            ],

            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'bon' => fn () => $request->session()->get('bon'),
                'patient' => fn () => $request->session()->get('patient'),
                'historique' => fn () => $request->session()->get('historique'),
                'bon_genere' => fn () => $request->session()->get('bon_genere'),
            ],
        ];
    }
}
