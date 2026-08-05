<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('affiliations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained()->cascadeOnDelete();
            $table->foreignId('mutuelle_id')->constrained()->cascadeOnDelete();
            $table->string('numero_adherent');
            $table->decimal('taux_prise_en_charge', 5, 2)->default(0);
            $table->date('date_debut')->nullable();
            $table->timestamps();
        });

    }

    public function down(): void
    {
        Schema::dropIfExists('affiliations');
    }
};
