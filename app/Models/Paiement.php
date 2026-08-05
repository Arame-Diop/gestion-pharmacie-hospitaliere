<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Paiement extends Model
{
    protected $fillable = [
        'bon_de_liaison_id', 'caissier_id', 'mutuelle_id',
        'montant_total', 'part_assuree', 'reste_a_charge', 'mode', 'date',
    ];

    protected $casts = [
        'montant_total'  => 'decimal:2',
        'part_assuree'   => 'decimal:2',
        'reste_a_charge' => 'decimal:2',
        'date'           => 'datetime',
    ];

    public function bonDeLiaison(): BelongsTo
    {
        return $this->belongsTo(BonDeLiaison::class);
    }

    public function caissier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'caissier_id');
    }

    public function mutuelle(): BelongsTo
    {
        return $this->belongsTo(Mutuelle::class);
    }

    public function recu(): HasOne
    {
        return $this->hasOne(Recu::class);
    }
}
