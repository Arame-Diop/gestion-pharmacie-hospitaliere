<?php

namespace App\Http\Controllers;

use App\Models\BonDeLiaison;
use App\Models\Dispensation;
use App\Models\LigneDispensation;
use App\Models\Ordonnance;
use App\Models\Stock;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class DispensationController extends Controller
{
    // Liste des ordonnances à dispenser (non encore dispensées)
    public function index()
    {
        $ordonnances = Ordonnance::with(['patient', 'lignes.medicament.stocks'])
            ->whereDoesntHave('dispensation')
            ->orderBy('date')
            ->get()
            ->map(fn (Ordonnance $o) => [
                'id' => $o->id,
                'numero' => $o->numero,
                'date' => $o->date?->format('d/m/Y H:i'),
                'patient' => $o->patient ? $o->patient->prenom . ' ' . $o->patient->nom : '—',
                'matricule' => $o->patient?->matricule,
                'nb_medicaments' => $o->lignes->count(),
            ]);

        return Inertia::render('Dispensations/Index', [
            'ordonnances' => $ordonnances,
        ]);
    }

    // Détail d'une ordonnance à dispenser (médicaments + stock + mutuelle, SANS le diagnostic)
    public function show(Ordonnance $ordonnance)
    {
        $ordonnance->load([
            'patient.affiliations.mutuelle',
            'lignes.medicament.stocks',
        ]);

        $affiliation = $ordonnance->patient?->affiliations?->first();

        return Inertia::render('Dispensations/Show', [
            'ordonnance' => [
                'id' => $ordonnance->id,
                'numero' => $ordonnance->numero,
                'date' => $ordonnance->date?->format('d/m/Y'),
                'patient' => $ordonnance->patient
                    ? $ordonnance->patient->prenom . ' ' . $ordonnance->patient->nom
                    : '—',
                'matricule' => $ordonnance->patient?->matricule,
                'mutuelle' => $affiliation?->mutuelle?->nom,
                'taux' => $affiliation ? (float) $affiliation->taux_prise_en_charge : 0,
                'lignes' => $ordonnance->lignes->map(fn ($l) => [
                    'id' => $l->id,
                    'medicament_id' => $l->medicament_id,
                    'medicament' => $l->medicament?->libelle,
                    'posologie' => $l->posologie,
                    'quantite_prescrite' => $l->quantite,
                    'prix_unitaire' => (float) ($l->medicament?->prix_unitaire ?? 0),
                    'stock_total' => (int) ($l->medicament?->stocks->sum('quantite') ?? 0),
                ])->values(),
            ],
        ]);
    }

    // Enregistre la dispensation (complète ou partielle) :
    // les médicaments cochés « délivré » sont remis et retirés du stock,
    // les autres sont marqués « indisponible » (le patient ira les chercher ailleurs).
    public function store(Request $request, Ordonnance $ordonnance)
    {
        // Sécurité : empêcher une double dispensation
        if ($ordonnance->dispensation()->exists()) {
            return back()->withErrors(['dispensation' => 'Cette ordonnance a déjà été dispensée.']);
        }

        $data = $request->validate([
            'lignes' => ['required', 'array', 'min:1'],
            'lignes.*.ligne_id' => ['required', 'integer'],
            'lignes.*.delivre' => ['required', 'boolean'],
        ]);

        $ordonnance->load('lignes.medicament.stocks');

        // Choix du pharmacien, indexés par ligne d'ordonnance
        $choix = collect($data['lignes'])->mapWithKeys(
            fn ($l) => [(int) $l['ligne_id'] => (bool) $l['delivre']]
        );

        // Chaque médicament de l'ordonnance doit avoir un choix
        foreach ($ordonnance->lignes as $ligne) {
            if (! $choix->has($ligne->id)) {
                return back()->withErrors(['dispensation' => 'Le choix manque pour ' . ($ligne->medicament?->libelle ?? 'un médicament') . '.']);
            }
        }

        // Au moins un médicament doit être délivré
        if (! $ordonnance->lignes->contains(fn ($l) => $choix[$l->id])) {
            return back()->withErrors(['dispensation' => 'Aucun médicament n\'est délivré. Laissez l\'ordonnance en attente.']);
        }

        // Le stock doit suffire pour chaque médicament délivré
        foreach ($ordonnance->lignes as $ligne) {
            if (! $choix[$ligne->id]) {
                continue;
            }
            $stockDispo = (int) ($ligne->medicament?->stocks->sum('quantite') ?? 0);
            if ($stockDispo < $ligne->quantite) {
                return back()->withErrors([
                    'dispensation' => 'Stock insuffisant pour ' . ($ligne->medicament?->libelle ?? 'un médicament')
                        . ' : ' . $stockDispo . ' disponible(s), ' . $ligne->quantite . ' demandé(s). Marquez-le comme indisponible.',
                ]);
            }
        }

        $numeroBon = null;

        DB::transaction(function () use ($ordonnance, $request, $choix, &$numeroBon) {
            $nbIndisponibles = $ordonnance->lignes->filter(fn ($l) => ! $choix[$l->id])->count();

            // 1. Créer la dispensation (partielle si au moins un médicament n'est pas délivré)
            $dispensation = Dispensation::create([
                'ordonnance_id' => $ordonnance->id,
                'pharmacien_id' => $request->user()->id,
                'date' => now(),
                'statut' => $nbIndisponibles > 0 ? 'partielle' : 'terminee',
            ]);

            // 2. Une ligne par médicament prescrit
            foreach ($ordonnance->lignes as $ligne) {
                if (! $choix[$ligne->id]) {
                    // Non délivré : quantité 0, donc exclu du total à payer
                    $dispensation->lignes()->create([
                        'medicament_id' => $ligne->medicament_id,
                        'quantite_delivree' => 0,
                        'indisponible' => true,
                    ]);
                    continue;
                }

                $quantite = (int) $ligne->quantite;

                // Décrément FIFO : on retire d'abord des lots qui périment le plus tôt
                $lots = Stock::where('medicament_id', $ligne->medicament_id)
                    ->where('quantite', '>', 0)
                    ->orderByRaw('date_peremption IS NULL, date_peremption ASC')
                    ->get();

                $reste = $quantite;
                foreach ($lots as $lot) {
                    if ($reste <= 0) break;
                    $retire = min($lot->quantite, $reste);
                    $lot->quantite -= $retire;
                    $lot->save();
                    $reste -= $retire;
                }

                // Garde-fou : si le stock ne suffit finalement pas, tout est annulé
                if ($reste > 0) {
                    throw ValidationException::withMessages([
                        'dispensation' => 'Stock insuffisant pour ' . ($ligne->medicament?->libelle ?? 'un médicament') . '.',
                    ]);
                }

                $dispensation->lignes()->create([
                    'medicament_id' => $ligne->medicament_id,
                    'quantite_delivree' => $quantite,
                    'indisponible' => false,
                ]);
            }

            // 3. Générer le bon de liaison
            $bon = BonDeLiaison::create([
                'dispensation_id' => $dispensation->id,
                'numero_unique' => 'TEMP',
                'date' => now(),
            ]);

            // Le numéro s'appuie sur l'id, unique garanti par MySQL même si
            // plusieurs pharmaciens dispensent au même moment
            $bon->numero_unique = 'BL-' . now()->year . '-' . str_pad($bon->id, 4, '0', STR_PAD_LEFT);
            $bon->save();

            $numeroBon = $bon->numero_unique;

            // 4. Marquer l'ordonnance comme dispensée
            $ordonnance->update(['statut' => 'dispensee']);
        });

        return redirect()->route('dispensations.index', [], 303)
            ->with('success', 'Dispensation effectuée.')
            ->with('bon_genere', $numeroBon);
    }

    // Registre de dispensation : liste de chaque médicament délivré (comme un carnet)
    public function registre()
    {
        $lignes = LigneDispensation::with([
            'dispensation.ordonnance.patient',
            'medicament',
        ])
            ->where('indisponible', false)
            ->get()
            ->sortByDesc(fn ($l) => $l->dispensation?->date)
            ->map(fn ($l) => [
                'id' => $l->id,
                'date' => $l->dispensation?->date?->format('d/m/Y H:i'),
                'medicament' => $l->medicament?->libelle,
                'quantite' => $l->quantite_delivree,
                'patient' => $l->dispensation?->ordonnance?->patient
                    ? $l->dispensation->ordonnance->patient->prenom . ' ' . $l->dispensation->ordonnance->patient->nom
                    : '—',
            ])
            ->values();

        return Inertia::render('Dispensations/Registre', [
            'lignes' => $lignes,
        ]);
    }
}
