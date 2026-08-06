<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\MedicamentController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\PaiementController;
use App\Http\Controllers\ConsultationController;
use App\Http\Controllers\DispensationController;
use App\Http\Controllers\MutuelleController;
use App\Http\Controllers\RemboursementController;

Route::get('/', function () {
    return redirect()->route('login');
});

Route::get('/dashboard', [DashboardController::class, 'index'])
    ->middleware(['auth', 'verified', 'nocache'])
    ->name('dashboard');

Route::middleware(['auth', 'nocache'])->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::middleware(['auth', 'verified', 'role:pharmacien,administrateur', 'nocache'])->group(function () {
    Route::get('/medicaments', [MedicamentController::class, 'index'])->name('medicaments.index');
    Route::post('/medicaments', [MedicamentController::class, 'store'])->name('medicaments.store');
    Route::put('/medicaments/{medicament}', [MedicamentController::class, 'update'])->name('medicaments.update');
    Route::delete('/medicaments/{medicament}', [MedicamentController::class, 'destroy'])->name('medicaments.destroy');
    Route::post('/medicaments/{medicament}/entree', [MedicamentController::class, 'entreeStock'])->name('medicaments.entree');
    Route::post('/medicaments/{medicament}/sortie', [MedicamentController::class, 'sortieStock'])->name('medicaments.sortie');
});

Route::middleware(['auth', 'verified', 'role:administrateur', 'nocache'])->group(function () {
    Route::get('/users', [UserController::class, 'index'])->name('users.index');
    Route::post('/users', [UserController::class, 'store'])->name('users.store');
    Route::put('/users/{user}', [UserController::class, 'update'])->name('users.update');
    Route::delete('/users/{user}', [UserController::class, 'destroy'])->name('users.destroy');
    Route::get('/mutuelles', [MutuelleController::class, 'index'])->name('mutuelles.index');
    Route::post('/mutuelles', [MutuelleController::class, 'store'])->name('mutuelles.store');
    Route::put('/mutuelles/{mutuelle}', [MutuelleController::class, 'update'])->name('mutuelles.update');
    Route::delete('/mutuelles/{mutuelle}', [MutuelleController::class, 'destroy'])->name('mutuelles.destroy');
    Route::get('/remboursements', [RemboursementController::class, 'index'])->name('remboursements.index');
    Route::get('/remboursements/{mutuelle}', [RemboursementController::class, 'show'])->name('remboursements.show');
});

Route::middleware(['auth', 'verified', 'role:caissier,administrateur', 'nocache'])->group(function () {
    Route::get('/caisse', [PaiementController::class, 'index'])->name('caisse.index');
    Route::post('/caisse/rechercher', [PaiementController::class, 'rechercher'])->name('caisse.rechercher');
    Route::post('/caisse/payer', [PaiementController::class, 'payer'])->name('caisse.payer');
    Route::get('/caisse/recu/{paiement}', [PaiementController::class, 'recu'])->name('caisse.recu');
});

Route::middleware(['auth', 'verified', 'role:medecin', 'nocache'])->group(function () {
    Route::get('/consultations', [ConsultationController::class, 'index'])->name('consultations.index');
    Route::post('/consultations/rechercher-patient', [ConsultationController::class, 'rechercherPatient'])->name('consultations.rechercher-patient');
    Route::post('/consultations', [ConsultationController::class, 'store'])->name('consultations.store');
    Route::get('/consultations/{consultation}/ordonnance', [ConsultationController::class, 'show'])->name('consultations.ordonnance');
    Route::post('/consultations/historique', [ConsultationController::class, 'historique'])->name('consultations.historique');
});

Route::middleware(['auth', 'verified', 'role:pharmacien', 'nocache'])->group(function () {
    Route::get('/dispensations', [DispensationController::class, 'index'])->name('dispensations.index');
    Route::get('/dispensations/registre', [DispensationController::class, 'registre'])->name('dispensations.registre');
    Route::get('/dispensations/{ordonnance}', [DispensationController::class, 'show'])->name('dispensations.show');
    Route::post('/dispensations/{ordonnance}', [DispensationController::class, 'store'])->name('dispensations.store');
});

require __DIR__.'/auth.php';
