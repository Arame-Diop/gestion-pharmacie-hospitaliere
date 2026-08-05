<?php

use Illuminate\Support\Facades\Route;
use App\Models\Medicament;
use App\Http\Controllers\Api\AuthApiController;

// ===== ROUTES PUBLIQUES (sans token) =====

Route::get('/ping', function () {
    return response()->json([
        'message' => 'API pharmacie opérationnelle',
        'hopital' => 'Hôpital Philippe Maguilène Senghor',
        'date'    => now()->toDateTimeString(),
    ]);
});

Route::post('/login', [AuthApiController::class, 'login']);

// ===== ROUTES PROTÉGÉES (token obligatoire) =====

Route::middleware('auth:sanctum')->group(function () {

    Route::get('/medicaments', function () {
        return Medicament::all();
    });

    Route::post('/logout', [AuthApiController::class, 'logout']);

    // L'utilisateur connecté peut récupérer ses propres infos

    Route::get('/me', function (\Illuminate\Http\Request $request) {
        return $request->user();
    });
});
