<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Medicament extends Model
{
    protected $fillable = ['code', 'libelle', 'forme', 'prix_unitaire', 'actif'];

    protected $casts = [
        'prix_unitaire' => 'decimal:2',
        'actif' => 'boolean',
    ];

    public function stocks(): HasMany
    {
        return $this->hasMany(Stock::class);
    }

    public function lignesOrdonnance(): HasMany
    {
        return $this->hasMany(LigneOrdonnance::class);
    }

    public function lignesDispensation(): HasMany
    {
        return $this->hasMany(LigneDispensation::class);
    }
}
