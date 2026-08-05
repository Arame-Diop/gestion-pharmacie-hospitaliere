<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Recu extends Model
{
    protected $table = 'recus';

    protected $fillable = ['paiement_id', 'numero', 'date'];

    protected $casts = ['date' => 'datetime'];

    public function paiement(): BelongsTo
    {
        return $this->belongsTo(Paiement::class);
    }
}
