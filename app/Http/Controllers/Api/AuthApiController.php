<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthApiController extends Controller
{
    // Connexion : reçoit email + password, renvoie un token
    public function login(Request $request)
    {
        // 1. On valide que si les champs sont bien envoyés
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        // 2. On cherche l'utilisateur par son email
        $user = User::where('email', $request->email)->first();

        // 3. On vérifie qu'il existe ET que le mot de passe est correct
        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Les identifiants sont incorrects.'],
            ]);
        }

        // 4. On génère un token pour cet utilisateur
        $token = $user->createToken('token-api')->plainTextToken;

        // 5. On renvoie le token + quelques infos utiles
        return response()->json([
            'token' => $token,
            'user'  => [
                'id'     => $user->id,
                'nom'    => $user->nom,
                'prenom' => $user->prenom,
                'email'  => $user->email,
                'role'   => $user->role,
            ],
        ]);
    }

    // Déconnexion : supprime le token utilisé
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Utilisateur Déconnecté.',
        ]);
    }
}
