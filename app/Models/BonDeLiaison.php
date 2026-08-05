<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class BonDeLiaison extends Model
{
    protected $table = 'bons_de_liaison';

    protected $fillable = ['dispensation_id', 'numero_unique', 'date'];

    protected $casts = ['date' => 'datetime'];

    public function dispensation(): BelongsTo
    {
        return $this->belongsTo(Dispensation::class);
    }

    public function paiement(): HasOne
    {
        return $this->hasOne(Paiement::class);
    }
}
