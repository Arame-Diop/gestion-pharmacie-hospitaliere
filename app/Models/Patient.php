<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Casts\EncryptedDate;

class Patient extends Model
{
    protected $fillable = ['matricule', 'nom', 'prenom', 'date_naissance', 'telephone'];

    protected $casts = [
        'nom'            => 'encrypted',
        'prenom'         => 'encrypted',
        'telephone'      => 'encrypted',
        'date_naissance' => EncryptedDate::class,
    ];

    public function affiliations(): HasMany
    {
        return $this->hasMany(Affiliation::class);
    }

    public function mutuelles(): BelongsToMany
    {
        return $this->belongsToMany(Mutuelle::class, 'affiliations')
            ->withPivot(['numero_adherent', 'taux_prise_en_charge', 'date_debut'])
            ->withTimestamps();
    }

    public function consultations(): HasMany
    {
        return $this->hasMany(Consultation::class);
    }

    public function ordonnances(): HasMany
    {
        return $this->hasMany(Ordonnance::class);
    }
}
