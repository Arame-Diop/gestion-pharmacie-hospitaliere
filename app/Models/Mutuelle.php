<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Mutuelle extends Model
{
    protected $fillable = ['nom', 'taux_base', 'actif'];

    protected $casts = [
        'taux_base' => 'decimal:2',
        'actif' => 'boolean',
    ];

    public function affiliations(): HasMany
    {
        return $this->hasMany(Affiliation::class);
    }

    public function patients(): BelongsToMany
    {
        return $this->belongsToMany(Patient::class, 'affiliations')
            ->withPivot(['numero_adherent', 'taux_prise_en_charge', 'date_debut'])
            ->withTimestamps();
    }
}
