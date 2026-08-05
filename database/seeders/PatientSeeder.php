<?php

namespace Database\Seeders;

use App\Models\Patient;
use Illuminate\Database\Seeder;

class PatientSeeder extends Seeder
{
    public function run(): void
    {
        // Patients considérés comme déjà enregistrés par l'accueil de l'hôpital,
        // chacun avec son IPP (Identifiant Permanent du Patient) sous forme de matricule.
        $patients = [
            ['matricule' => 'PAT-2026-00001', 'nom' => 'DIOP',   'prenom' => 'Ahmedou Malick',      'date_naissance' => '1990-03-12', 'telephone' => '775085014'],
            ['matricule' => 'PAT-2026-00002', 'nom' => 'DIOP', 'prenom' => 'Cheikh Ahmed Tidiane',   'date_naissance' => '1985-07-25', 'telephone' => '775085015'],
            ['matricule' => 'PAT-2026-00003', 'nom' => 'FALL',   'prenom' => 'Adjafatou',    'date_naissance' => '1998-11-03', 'telephone' => '777325350'],
            ['matricule' => 'PAT-2026-00004', 'nom' => 'SOW',    'prenom' => 'Sokhna Aida',    'date_naissance' => '1979-01-19', 'telephone' => '775206013'],
            ['matricule' => 'PAT-2026-00005', 'nom' => 'FALL',     'prenom' => 'Nogaye Laye',  'date_naissance' => '2001-05-30', 'telephone' => '777777777'],

        ];

        foreach ($patients as $p) {
            Patient::firstOrCreate(['matricule' => $p['matricule']], $p);
        }
    }
}
