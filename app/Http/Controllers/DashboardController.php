<?php

namespace App\Http\Controllers;

use App\Models\Consultation;
use App\Models\Dispensation;
use App\Models\LigneDispensation;
use App\Models\Medicament;
use App\Models\Ordonnance;
use App\Models\Paiement;
use App\Models\Stock;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    private const SEUIL_STOCK_FAIBLE = 10;

    public function index(Request $request)
    {
        $user = $request->user();
        $role = $user->role;

        return match ($role) {
            'medecin'        => Inertia::render('Dashboard/Medecin', $this->statsMedecin($user->id)),
            'pharmacien'     => Inertia::render('Dashboard/Pharmacien', $this->statsPharmacien()),
            'caissier'       => Inertia::render('Dashboard/Caissier', $this->statsCaissier()),
            'administrateur' => Inertia::render('Dashboard/Admin', $this->statistiquesAdmin()),
            default          => Inertia::render('Dashboard'),
        };
    }

    // --- Statistiques du médecin connecté ---
    private function statsMedecin(int $medecinId): array
    {
        return [
            'stats' => [
                'mes_consultations' => Consultation::where('medecin_id', $medecinId)->count(),
                'consultations_jour' => Consultation::where('medecin_id', $medecinId)
                    ->whereDate('date', today())->count(),
                'mes_ordonnances' => Ordonnance::whereHas('consultation', fn ($q) => $q->where('medecin_id', $medecinId))->count(),
            ],
        ];
    }

    // --- Statistiques du pharmacien ---
    private function statsPharmacien(): array
    {
        $seuil = self::SEUIL_STOCK_FAIBLE;

        // Stock par médicament pour compter ruptures et stock faible
        $medicaments = Medicament::with('stocks')->get();
        $rupture = 0;
        $faible = 0;
        foreach ($medicaments as $m) {
            $total = (int) $m->stocks->sum('quantite');
            if ($total <= 0) $rupture++;
            elseif ($total < $seuil) $faible++;
        }

        return [
            'stats' => [
                'a_dispenser' => Ordonnance::whereDoesntHave('dispensation')->count(),
                'dispensations_jour' => Dispensation::whereDate('date', today())->count(),
                'rupture' => $rupture,
                'stock_faible' => $faible,
                'seuil' => $seuil,
            ],
        ];
    }

    // --- Statistiques du caissier ---
    private function statsCaissier(): array
    {
        return [
            'stats' => [
                'paiements_jour' => Paiement::whereDate('date', today())->count(),
                'encaisse_jour' => (float) Paiement::whereDate('date', today())->sum('reste_a_charge'),
                'encaisse_total' => (float) Paiement::sum('reste_a_charge'),
            ],
        ];
    }

    // --- Statistiques administrateur (tableau de bord complet) ---
    private function statistiquesAdmin(): array
    {
        $seuil = self::SEUIL_STOCK_FAIBLE;

        $medicaments = Medicament::with('stocks')->orderBy('libelle')->get();

        $enRupture = [];
        $stockFaible = [];
        foreach ($medicaments as $m) {
            $total = (int) $m->stocks->sum('quantite');
            $ligne = ['libelle' => $m->libelle, 'stock' => $total];
            if ($total <= 0) {
                $enRupture[] = $ligne;
            } elseif ($total < $seuil) {
                $stockFaible[] = $ligne;
            }
        }

        $topDispenses = LigneDispensation::select('medicament_id', DB::raw('SUM(quantite_delivree) as total'))
            ->groupBy('medicament_id')
            ->orderByDesc('total')
            ->take(10)
            ->get()
            ->map(fn ($l) => [
                'libelle' => Medicament::find($l->medicament_id)?->libelle ?? '—',
                'total' => (int) $l->total,
            ]);

        $bientotPerimes = Stock::with('medicament')
            ->where('quantite', '>', 0)
            ->whereNotNull('date_peremption')
            ->whereDate('date_peremption', '<=', now()->addDays(90))
            ->orderBy('date_peremption')
            ->take(10)
            ->get()
            ->map(fn (Stock $s) => [
                'libelle' => $s->medicament?->libelle ?? '—',
                'lot' => $s->lot,
                'quantite' => (int) $s->quantite,
                'date_peremption' => $s->date_peremption?->format('d/m/Y'),
            ]);

        return [
            'stats' => [
                'total_medicaments' => $medicaments->count(),
                'nb_rupture' => count($enRupture),
                'nb_stock_faible' => count($stockFaible),
                'nb_consultations' => Consultation::count(),
                'nb_ordonnances' => Ordonnance::count(),
                'nb_dispensations' => Dispensation::count(),
                'total_encaisse' => (float) Paiement::sum('reste_a_charge'),
                'total_mutuelles' => (float) Paiement::sum('part_assuree'),
            ],
            'enRupture' => $enRupture,
            'stockFaible' => $stockFaible,
            'topDispenses' => $topDispenses,
            'bientotPerimes' => $bientotPerimes,
            'seuil' => $seuil,
        ];
    }
}
