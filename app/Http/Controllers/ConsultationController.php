<?php

namespace App\Http\Controllers;

use App\Models\Consultation;
use App\Models\Medicament;
use App\Models\Ordonnance;
use App\Models\Patient;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ConsultationController extends Controller
{
    // Page médecin : liste des consultations + recherche patient
    public function index(Request $request)
    {
        $consultations = Consultation::with(['patient', 'ordonnance.lignes'])
            ->where('medecin_id', $request->user()->id)
            ->orderByDesc('date')
            ->take(20)
            ->get()
            ->map(fn (Consultation $c) => [
                'id' => $c->id,
                'patient' => $c->patient ? $c->patient->prenom . ' ' . $c->patient->nom : '—',
                'matricule' => $c->patient?->matricule,
                'motif' => $c->motif,
                'diagnostic' => $c->diagnostic,
                'date' => $c->date?->format('d/m/Y H:i'),
                'nb_medicaments' => $c->ordonnance?->lignes->count() ?? 0,
            ]);

        return Inertia::render('Consultations/Index', [
            'consultations' => $consultations,
        ]);
    }

    // Recherche de médicaments ACTIFS par nom ou code (suggestions pour la prescription)
    public function rechercherMedicaments(Request $request)
    {
        $q = trim((string) $request->query('q', ''));

        if (mb_strlen($q) < 2) {
            return response()->json([]);
        }

        $q = addcslashes($q, '%_\\');

        $medicaments = Medicament::withSum('stocks as stock_total', 'quantite')
            ->where('actif', true)
            ->where(function ($w) use ($q) {
                $w->where('libelle', 'like', "%{$q}%")
                    ->orWhere('code', 'like', "%{$q}%");
            })
            ->orderBy('libelle')
            ->limit(8)
            ->get()
            ->map(fn (Medicament $m) => [
                'id' => $m->id,
                'code' => $m->code,
                'libelle' => $m->libelle,
                'forme' => $m->forme,
                'stock_total' => (int) $m->stock_total,
            ]);

        return response()->json($medicaments);
    }

    // Recherche d'un patient par matricule (IPP) pour le rattacher à la consultation
    public function rechercherPatient(Request $request)
    {
        $data = $request->validate(['matricule' => ['required', 'string']]);

        $patient = Patient::where('matricule', $data['matricule'])->first();

        if (! $patient) {
            return back()->withErrors(['matricule' => 'Patient introuvable. Vérifiez auprès de l\'accueil.']);
        }

        return back()->with('patient', [
            'id' => $patient->id,
            'matricule' => $patient->matricule,
            'nom' => $patient->nom,
            'prenom' => $patient->prenom,
        ]);
    }

    // Historique médical complet d'un patient (toutes consultations, tous médecins) + état de retrait
    public function historique(Request $request)
    {
        $data = $request->validate(['matricule' => ['required', 'string']]);

        $patient = Patient::where('matricule', $data['matricule'])->first();

        if (! $patient) {
            return back()->withErrors(['historique' => 'Patient introuvable. Vérifiez auprès de l\'accueil.']);
        }

        $consultations = Consultation::with([
            'medecin',
            'ordonnance.lignes.medicament',
            'ordonnance.dispensation.lignes',
        ])
            ->where('patient_id', $patient->id)
            ->orderByDesc('date')
            ->get()
            ->map(function (Consultation $c) {
                $ordonnance = $c->ordonnance;
                $dispensation = $ordonnance?->dispensation;

                // Calcul de l'état de retrait à la pharmacie : non retirée, partielle ou complète
                if (! $dispensation) {
                    $etatRetrait = 'non_retiree';
                } elseif ($dispensation->lignes->contains('indisponible', true)) {
                    $etatRetrait = 'partielle';
                } else {
                    $etatRetrait = 'retiree';
                }

                return [
                    'id' => $c->id,
                    'date' => $c->date?->format('d/m/Y H:i'),
                    'medecin' => $c->medecin ? 'Dr ' . $c->medecin->prenom . ' ' . $c->medecin->nom : '—',
                    'specialite' => $c->medecin?->specialite,
                    'motif' => $c->motif,
                    'diagnostic' => $c->diagnostic,
                    'analyses' => $c->analyses,
                    'etat_retrait' => $etatRetrait,
                    'medicaments' => $ordonnance
                        ? $ordonnance->lignes->map(function ($l) use ($dispensation) {
                            $ligneDisp = $dispensation?->lignes->firstWhere('medicament_id', $l->medicament_id);

                            return [
                                'libelle' => $l->medicament?->libelle,
                                'posologie' => $l->posologie,
                                'quantite' => $l->quantite,
                                // null tant que l'ordonnance n'est pas dispensée
                                'delivre' => $dispensation ? ! ($ligneDisp?->indisponible ?? false) : null,
                            ];
                        })->values()
                        : [],
                ];
            });

        return back()->with('historique', [
            'patient' => $patient->prenom . ' ' . $patient->nom,
            'matricule' => $patient->matricule,
            'consultations' => $consultations,
        ]);
    }

    // Enregistre la consultation + l'ordonnance + les lignes, en une transaction
    public function store(Request $request)
    {
        $data = $request->validate([
            // Patient : obligatoirement existant (enregistré par l'accueil au préalable)
            'patient_id' => ['required', 'exists:patients,id'],
            // Consultation
            'motif' => ['nullable', 'string', 'max:255'],
            'diagnostic' => ['nullable', 'string'],
            'analyses' => ['nullable', 'string'],
            // Lignes d'ordonnance : seuls les médicaments actifs peuvent être prescrits
            'lignes' => ['required', 'array', 'min:1'],
            'lignes.*.medicament_id' => ['required', Rule::exists('medicaments', 'id')->where('actif', true)],
            'lignes.*.posologie' => ['nullable', 'string', 'max:255'],
            'lignes.*.duree' => ['nullable', 'integer', 'min:1'],
            'lignes.*.quantite' => ['required', 'integer', 'min:1'],
        ]);

        DB::transaction(function () use ($data, $request) {
            // 1. Patient : on utilise l'identifiant existant (créé par l'accueil)
            $patientId = $data['patient_id'];

            // 2. Consultation
            $consultation = Consultation::create([
                'patient_id' => $patientId,
                'medecin_id' => $request->user()->id,
                'date' => now(),
                'motif' => $data['motif'] ?? null,
                'diagnostic' => $data['diagnostic'] ?? null,
                'analyses' => $data['analyses'] ?? null,
            ]);

            // 3. Ordonnance
            $ordonnance = Ordonnance::create([
                'consultation_id' => $consultation->id,
                'patient_id' => $patientId,
                'numero' => 'ORD-' . now()->format('YmdHis'),
                'date' => now(),
                'statut' => 'creee',
            ]);

            // 4. Lignes de l'ordonnance
            foreach ($data['lignes'] as $ligne) {
                $ordonnance->lignes()->create([
                    'medicament_id' => $ligne['medicament_id'],
                    'posologie' => $ligne['posologie'] ?? null,
                    'duree' => $ligne['duree'] ?? null,
                    'quantite' => $ligne['quantite'],
                ]);
            }
        });

        return redirect()->route('consultations.index', [], 303)
            ->with('success', 'Consultation et ordonnance enregistrées.');
    }

    // Affiche une ordonnance au format document (imprimable)
    public function show(Consultation $consultation)
    {
        $consultation->load(['patient', 'medecin', 'ordonnance.lignes.medicament']);

        $ordonnance = $consultation->ordonnance;

        return Inertia::render('Ordonnances/Show', [
            'ordonnance' => [
                'numero' => $ordonnance?->numero,
                'date' => $ordonnance?->date?->format('d/m/Y'),
                'medecin' => $consultation->medecin
                    ? $consultation->medecin->prenom . ' ' . $consultation->medecin->nom
                    : '—',
                'specialite' => $consultation->medecin?->specialite,
                'patient' => $consultation->patient
                    ? $consultation->patient->prenom . ' ' . $consultation->patient->nom
                    : '—',
                'matricule' => $consultation->patient?->matricule,
                'motif' => $consultation->motif,
                'analyses' => $consultation->analyses,
                'lignes' => $ordonnance
                    ? $ordonnance->lignes->map(fn ($l) => [
                        'medicament' => $l->medicament?->libelle,
                        'forme' => $l->medicament?->forme,
                        'posologie' => $l->posologie,
                        'duree' => $l->duree,
                        'quantite' => $l->quantite,
                    ])->values()
                    : [],
            ],
        ]);
    }
}
