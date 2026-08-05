<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('paiements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('bon_de_liaison_id')->constrained('bons_de_liaison')->cascadeOnDelete();
            $table->foreignId('caissier_id')->constrained('users');
            $table->decimal('montant_total', 10, 2)->default(0);
            $table->decimal('part_assuree', 10, 2)->default(0);
            $table->decimal('reste_a_charge', 10, 2)->default(0);
            $table->string('mode')->nullable();
            $table->dateTime('date');
            $table->timestamps();
        });

    }

    public function down(): void
    {
        Schema::dropIfExists('paiements');
    }
};
