<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable;

    public const ROLE_MEDECIN     = 'medecin';
    public const ROLE_PHARMACIEN  = 'pharmacien';
    public const ROLE_CAISSIER    = 'caissier';
    public const ROLE_ADMIN       = 'administrateur';

    protected $fillable = [
        'nom', 'prenom', 'email', 'password', 'role',
        'specialite', 'numero_ordre', 'matricule', 'niveau_acces', 'actif',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'actif' => 'boolean',
        ];
    }

    public function consultations(): HasMany
    {
        return $this->hasMany(Consultation::class, 'medecin_id');
    }

    public function dispensations(): HasMany
    {
        return $this->hasMany(Dispensation::class, 'pharmacien_id');
    }

    public function paiements(): HasMany
    {
        return $this->hasMany(Paiement::class, 'caissier_id');
    }

    public function isMedecin(): bool    { return $this->role === self::ROLE_MEDECIN; }
    public function isPharmacien(): bool { return $this->role === self::ROLE_PHARMACIEN; }
    public function isCaissier(): bool   { return $this->role === self::ROLE_CAISSIER; }
    public function isAdmin(): bool      { return $this->role === self::ROLE_ADMIN; }
}
