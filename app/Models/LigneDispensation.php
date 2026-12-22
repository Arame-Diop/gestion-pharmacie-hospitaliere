<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LigneDispensation extends Model
{
    protected $fillable = ['dispensation_id', 'medicament_id', 'quantite_delivree', 'indisponible'];

    protected $casts = ['indisponible' => 'boolean'];

    public function dispensation(): BelongsTo
    {
        return $this->belongsTo(Dispensation::class);
    }

    public function medicament(): BelongsTo
    {
        return $this->belongsTo(Medicament::class);
    }
}
