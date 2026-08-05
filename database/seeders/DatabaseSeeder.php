<?php

namespace Database\Seeders;

use App\Models\Affiliation;
use App\Models\Medicament;
use App\Models\Mutuelle;
use App\Models\Patient;
use App\Models\Stock;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // --- Un utilisateur par rôle (mot de passe : password) ---
        User::create([
            'nom' => 'Diop', 'prenom' => 'Awa',
            'email' => 'medecin@pharmacie.sn',
            'password' => 'password',
            'role' => User::ROLE_MEDECIN,
            'specialite' => 'Médecine générale',
            'numero_ordre' => 'MED-001',
        ]);

        User::create([
            'nom' => 'Ndiaye', 'prenom' => 'Mamadou',
            'email' => 'pharmacien@pharmacie.sn',
            'password' => 'password',
            'role' => User::ROLE_PHARMACIEN,
            'numero_ordre' => 'PH-001',
        ]);

        User::create([
            'nom' => 'Fall', 'prenom' => 'Fatou',
            'email' => 'caissier@pharmacie.sn',
            'password' => 'password',
            'role' => User::ROLE_CAISSIER,
            'matricule' => 'CAIS-001',
        ]);

        User::create([
            'nom' => 'Sow', 'prenom' => 'Ibrahima',
            'email' => 'admin@pharmacie.sn',
            'password' => 'password',
            'role' => User::ROLE_ADMIN,
            'niveau_acces' => 'super',
        ]);

        // --- Mutuelles ---
        $ipm = Mutuelle::create([
            'nom' => 'IPM Hôpital',
            'taux_base' => 80.00,
        ]);

        Mutuelle::create([
            'nom' => 'IPRES',
            'taux_base' => 60.00,
        ]);

        // --- Patients (considérés comme enregistrés par l'accueil, chacun avec son IPP) ---
        $patients = [
            ['matricule' => 'PAT-2026-00001', 'nom' => 'DIOP',   'prenom' => 'Ahmedou Malick',      'date_naissance' => '1990-03-12', 'telephone' => '775085014'],
            ['matricule' => 'PAT-2026-00002', 'nom' => 'DIOP', 'prenom' => 'Cheikh Ahmed Tidiane',   'date_naissance' => '1985-07-25', 'telephone' => '775085015'],
            ['matricule' => 'PAT-2026-00003', 'nom' => 'FALL',   'prenom' => 'Adjafatou',    'date_naissance' => '1998-11-03', 'telephone' => '777325350'],
            ['matricule' => 'PAT-2026-00004', 'nom' => 'SOW',    'prenom' => 'Sokhna Aida',    'date_naissance' => '1979-01-19', 'telephone' => '775206013'],
            ['matricule' => 'PAT-2026-00005', 'nom' => 'FALL',     'prenom' => 'Nogaye Laye',  'date_naissance' => '2001-05-30', 'telephone' => '777777777'],

        ];

        $premierPatient = null;
        foreach ($patients as $p) {
            $patient = Patient::create($p);
            if ($premierPatient === null) {
                $premierPatient = $patient;
            }
        }

        // --- Affiliation (1er patient -> IPM) pour la démo ---
        Affiliation::create([
            'patient_id' => $premierPatient->id,
            'mutuelle_id' => $ipm->id,
            'numero_adherent' => 'ADH-001',
            'taux_prise_en_charge' => 80.00,
            'date_debut' => '2026-01-01',
        ]);

        // --- Médicaments + stock ---
        $meds = [
            ['code' => 'MED-PARA', 'libelle' => 'Paracétamol 500mg', 'forme' => 'Comprimé', 'prix' => 500,  'qte' => 200, 'lot' => 'LOT-A'],
            ['code' => 'MED-AMOX', 'libelle' => 'Amoxicilline 1g',   'forme' => 'Comprimé', 'prix' => 1500, 'qte' => 120, 'lot' => 'LOT-B'],
            ['code' => 'MED-IBU',  'libelle' => 'Ibuprofène 400mg',  'forme' => 'Comprimé', 'prix' => 800,  'qte' => 80,  'lot' => 'LOT-C'],
        ];

        foreach ($meds as $m) {
            $medicament = Medicament::create([
                'code' => $m['code'],
                'libelle' => $m['libelle'],
                'forme' => $m['forme'],
                'prix_unitaire' => $m['prix'],
            ]);

            Stock::create([
                'medicament_id' => $medicament->id,
                'quantite' => $m['qte'],
                'lot' => $m['lot'],
                'date_peremption' => '2027-12-31',
            ]);
        }
    }
}
