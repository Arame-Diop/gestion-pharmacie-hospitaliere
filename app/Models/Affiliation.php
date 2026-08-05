<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Affiliation extends Model
{
    protected $fillable = ['patient_id', 'mutuelle_id', 'numero_adherent', 'taux_prise_en_charge', 'date_debut'];

    protected $casts = [
        'taux_prise_en_charge' => 'decimal:2',
        'date_debut' => 'date',
    ];

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function mutuelle(): BelongsTo
    {
        return $this->belongsTo(Mutuelle::class);
    }
}
