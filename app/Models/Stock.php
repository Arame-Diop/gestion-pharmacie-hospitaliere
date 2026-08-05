<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Stock extends Model
{
    protected $fillable = ['medicament_id', 'quantite', 'lot', 'date_peremption'];

    protected $casts = ['date_peremption' => 'date'];

    public function medicament(): BelongsTo
    {
        return $this->belongsTo(Medicament::class);
    }

    public function alertes(): HasMany
    {
        return $this->hasMany(Alerte::class);
    }
}
