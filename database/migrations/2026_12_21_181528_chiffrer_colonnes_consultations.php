<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private function colonnes(): array
    {
        return array_values(array_filter(
            ['motif', 'diagnostic', 'analyses'],
            fn ($c) => Schema::hasColumn('consultations', $c)
        ));
    }

    public function up(): void
    {
        $colonnes = $this->colonnes();

        // Les colonnes deviennent du texte long (une valeur chiffrée est très longue)
        Schema::table('consultations', function (Blueprint $table) use ($colonnes) {
            foreach ($colonnes as $c) {
                $table->text($c)->nullable()->change();
            }
        });

        // Les consultations déjà présentes sont chiffrées sur place
        foreach (DB::table('consultations')->get() as $row) {
            $maj = [];
            foreach ($colonnes as $c) {
                $maj[$c] = $row->$c ? Crypt::encryptString($row->$c) : null;
            }
            DB::table('consultations')->where('id', $row->id)->update($maj);
        }
    }

    public function down(): void
    {
        $colonnes = $this->colonnes();

        foreach (DB::table('consultations')->get() as $row) {
            $maj = [];
            foreach ($colonnes as $c) {
                $maj[$c] = $row->$c ? Crypt::decryptString($row->$c) : null;
            }
            DB::table('consultations')->where('id', $row->id)->update($maj);
        }

        Schema::table('consultations', function (Blueprint $table) use ($colonnes) {
            foreach ($colonnes as $c) {
                $c === 'motif'
                    ? $table->string('motif')->nullable()->change()
                    : $table->text($c)->nullable()->change();
            }
        });
    }
};
