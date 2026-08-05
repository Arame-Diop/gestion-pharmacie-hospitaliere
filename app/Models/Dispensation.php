<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Dispensation extends Model
{
    protected $fillable = ['ordonnance_id', 'pharmacien_id', 'date', 'statut'];

    protected $casts = ['date' => 'datetime'];

    public function ordonnance(): BelongsTo
    {
        return $this->belongsTo(Ordonnance::class);
    }

    public function pharmacien(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pharmacien_id');
    }

    public function lignes(): HasMany
    {
        return $this->hasMany(LigneDispensation::class);
    }

    public function bonDeLiaison(): HasOne
    {
        return $this->hasOne(BonDeLiaison::class);
    }
}
