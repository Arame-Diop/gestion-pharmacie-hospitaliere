<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Ordonnance extends Model
{
    protected $fillable = ['consultation_id', 'patient_id', 'numero', 'date', 'statut'];

    protected $casts = ['date' => 'datetime'];

    public function consultation(): BelongsTo
    {
        return $this->belongsTo(Consultation::class);
    }

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function lignes(): HasMany
    {
        return $this->hasMany(LigneOrdonnance::class);
    }

    public function dispensation(): HasOne
    {
        return $this->hasOne(Dispensation::class);
    }
}
