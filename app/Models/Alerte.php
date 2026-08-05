<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Alerte extends Model
{
    protected $fillable = ['stock_id', 'type', 'seuil', 'message'];

    public function stock(): BelongsTo
    {
        return $this->belongsTo(Stock::class);
    }
}
