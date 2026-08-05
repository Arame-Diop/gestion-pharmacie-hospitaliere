<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ordonnances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('consultation_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('patient_id')->constrained()->cascadeOnDelete();
            $table->string('numero')->unique();
            $table->dateTime('date');
            $table->string('statut')->default('creee');
            $table->timestamps();
        });

    }

    public function down(): void
    {
        Schema::dropIfExists('ordonnances');
    }
};
