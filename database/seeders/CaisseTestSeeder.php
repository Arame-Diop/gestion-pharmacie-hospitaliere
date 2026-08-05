<?php

namespace Database\Seeders;

use App\Models\Affiliation;
use App\Models\BonDeLiaison;
use App\Models\Dispensation;
use App\Models\LigneDispensation;
use App\Models\Medicament;
use App\Models\Mutuelle;
use App\Models\Ordonnance;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Database\Seeder;

class CaisseTestSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Un pharmacien (pour la dispensation) — on prend le premier existant
        $pharmacien = User::where('role', 'pharmacien')->first();

        // 2. Une mutuelle (taux 80%) — on réutilise ou on crée
        $mutuelle = Mutuelle::first() ?? Mutuelle::create([
            'nom' => 'IPM Hopital',
            'taux_prise_en_charge' => 80,
        ]);

        // 3. Un patient
        $patient = Patient::first();

        // 4. Affiliation patient ↔ mutuelle (taux 80%)
        Affiliation::firstOrCreate(
            ['patient_id' => $patient->id, 'mutuelle_id' => $mutuelle->id],
            ['numero_adherent' => 'ADH-TEST-001', 'taux_prise_en_charge' => 80, 'date_debut' => now()]
        );

        // 5. Deux médicaments (on prend les 2 premiers)
        $medicaments = Medicament::take(2)->get();

        // 6. Une ordonnance pour ce patient
        $ordonnance = Ordonnance::create([
            'patient_id' => $patient->id,
            'numero' => 'ORD-TEST-' . now()->format('His'),
            'date' => now(),
            'statut' => 'creee',
        ]);

        // 7. Une dispensation liée à l'ordonnance
        $dispensation = Dispensation::create([
            'ordonnance_id' => $ordonnance->id,
            'pharmacien_id' => $pharmacien->id,
            'date' => now(),
            'statut' => 'terminee',
        ]);

        // 8. Deux lignes de dispensation (2 unités de chaque médicament)
        foreach ($medicaments as $med) {
            LigneDispensation::create([
                'dispensation_id' => $dispensation->id,
                'medicament_id' => $med->id,
                'quantite_delivree' => 2,
            ]);
        }

        // 9. Le bon de liaison (numéro unique) — c'est ce que le caissier saisira
        $bon = BonDeLiaison::create([
            'dispensation_id' => $dispensation->id,
            'numero_unique' => 'BL-' . now()->format('YmdHis'),
            'date' => now(),
        ]);

        $this->command->info('Bon de liaison de test créé : ' . $bon->numero_unique);
    }
}
