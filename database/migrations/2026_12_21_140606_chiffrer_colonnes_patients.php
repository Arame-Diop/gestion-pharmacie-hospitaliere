<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Les colonnes deviennent du texte long (une valeur chiffrée est très longue)
        Schema::table('patients', function (Blueprint $table) {
            $table->text('nom')->change();
            $table->text('prenom')->change();
            $table->text('date_naissance')->nullable()->change();
            $table->text('telephone')->nullable()->change();
        });

        // 2. Les patients déjà présents sont chiffrés sur place
        foreach (DB::table('patients')->get() as $p) {
            DB::table('patients')->where('id', $p->id)->update([
                'nom'            => Crypt::encryptString($p->nom),
                'prenom'         => Crypt::encryptString($p->prenom),
                'date_naissance' => $p->date_naissance ? Crypt::encryptString(substr($p->date_naissance, 0, 10)) : null,
                'telephone'      => $p->telephone ? Crypt::encryptString($p->telephone) : null,
            ]);
        }
    }

    public function down(): void
    {
        foreach (DB::table('patients')->get() as $p) {
            DB::table('patients')->where('id', $p->id)->update([
                'nom'            => Crypt::decryptString($p->nom),
                'prenom'         => Crypt::decryptString($p->prenom),
                'date_naissance' => $p->date_naissance ? Crypt::decryptString($p->date_naissance) : null,
                'telephone'      => $p->telephone ? Crypt::decryptString($p->telephone) : null,
            ]);
        }

        Schema::table('patients', function (Blueprint $table) {
            $table->string('nom')->change();
            $table->string('prenom')->change();
            $table->date('date_naissance')->nullable()->change();
            $table->string('telephone')->nullable()->change();
        });
    }
};
