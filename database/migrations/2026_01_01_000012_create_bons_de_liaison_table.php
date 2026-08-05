<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bons_de_liaison', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dispensation_id')->constrained()->cascadeOnDelete();
            $table->string('numero_unique')->unique();
            $table->dateTime('date');
            $table->timestamps();
        });

    }

    public function down(): void
    {
        Schema::dropIfExists('bons_de_liaison');
    }
};
