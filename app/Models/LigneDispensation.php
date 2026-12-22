<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('ligne_dispensations', function (Blueprint $table) {
            // Vrai quand le médicament n'a pas pu être délivré (le patient ira le chercher ailleurs)
            $table->boolean('indisponible')->default(false);
        });
    }

    public function down(): void
    {
        Schema::table('ligne_dispensations', function (Blueprint $table) {
            $table->dropColumn('indisponible');
        });
    }
};
