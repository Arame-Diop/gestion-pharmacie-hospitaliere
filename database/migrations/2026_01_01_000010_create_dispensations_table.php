<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dispensations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ordonnance_id')->constrained()->cascadeOnDelete();
            $table->foreignId('pharmacien_id')->constrained('users');
            $table->dateTime('date');
            $table->string('statut')->default('en_cours');
            $table->timestamps();
        });

    }

    public function down(): void
    {
        Schema::dropIfExists('dispensations');
    }
};
