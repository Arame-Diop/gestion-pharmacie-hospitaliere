<?php

namespace App\Http\Controllers;

use App\Models\BonDeLiaison;
use App\Models\Mutuelle;
use App\Models\Paiement;
use App\Models\Recu;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class PaiementController extends Controller
{
    // Page caisse : liste des derniers paiements + liste des mutuelles disponibles
    public function index()
    {
        $paiements = Paiement::with(['bonDeLiaison', 'mutuelle', 'recu'])
            ->orderByDesc('date')
            ->take(20)
            ->get()
            ->map(fn (Paiement $p) => [
                'id' => $p->id,
                'numero_bon' => $p->bonDeLiaison?->numero_unique,
                'mutuelle' => $p->mutuelle?->nom,
                'montant_total' => $p->montant_total,
                'part_assuree' => $p->part_assuree,
                'reste_a_charge' => $p->reste_a_charge,
                'mode' => $p->mode,
                'date' => $p->date?->format('d/m/Y H:i'),
                'a_recu' => $p->recu !== null,
            ]);

        return Inertia::render('Caisse/Index', [
            'paiements' => $paiements,
            'mutuelles' => $this->listeMutuelles(),
        ]);
    }

    // Recherche d'un bon par son numéro (complet ou juste les derniers chiffres)
    public function rechercher(Request $request)
    {
        $data = $request->validate([
            'numero' => ['required', 'string'],
        ]);

        $saisie = trim($data['numero']);

        // On cherche une correspondance exacte, ou un numéro qui se termine par la saisie
        $bons = BonDeLiaison::where('numero_unique', $saisie)
            ->orWhere('numero_unique', 'like', '%' . $saisie)
            ->get();

        if ($bons->isEmpty()) {
            return back()->withErrors(['numero' => 'Aucun bon de liaison trouvé avec ce numéro.']);
        }

        if ($bons->count() > 1) {
            return back()->withErrors(['numero' => 'Plusieurs bons correspondent. Veuillez saisir un numéro plus précis.']);
        }

        $bon = $bons->first();

        // Le bon a-t-il déjà été payé ?
        if (Paiement::where('bon_de_liaison_id', $bon->id)->exists()) {
            return back()->withErrors(['numero' => 'Ce bon de liaison a déjà été payé.']);
        }

        // Calcul du montant total = somme (quantité délivrée × prix unitaire)
        $dispensation = $bon->dispensation()->with(['lignes.medicament'])->first();

        $montantTotal = 0;
        foreach ($dispensation->lignes as $ligne) {
            $montantTotal += $ligne->quantite_delivree * ($ligne->medicament->prix_unitaire ?? 0);
        }

        // On renvoie le bon avec son montant brut (la mutuelle sera choisie par le caissier)
        return back()->with('bon', [
            'id' => $bon->id,
            'numero' => $bon->numero_unique,
            'montant_total' => $montantTotal,
        ]);
    }

    // Encaissement : crée le paiement + génère le reçu
    public function payer(Request $request)
    {
        $data = $request->validate([
            'bon_de_liaison_id' => ['required', 'exists:bons_de_liaison,id'],
            // Seules les mutuelles actives peuvent être appliquées à un nouveau paiement
            'mutuelle_id' => ['nullable', Rule::exists('mutuelles', 'id')->where('actif', true)],
            'montant_total' => ['required', 'numeric', 'min:0'],
            'part_assuree' => ['required', 'numeric', 'min:0'],
            'reste_a_charge' => ['required', 'numeric', 'min:0'],
            'mode' => ['required', 'string', 'max:50'],
        ]);

        // Sécurité : la part assurée ne peut pas dépasser le montant total
        if ($data['part_assuree'] > $data['montant_total']) {
            return back()->withErrors(['numero' => 'La part assurée dépasse le montant total.']);
        }

        // Sécurité : on revérifie que le bon n'a pas déjà été payé
        if (Paiement::where('bon_de_liaison_id', $data['bon_de_liaison_id'])->exists()) {
            return back()->withErrors(['numero' => 'Ce bon a déjà été payé.']);
        }

        $paiement = Paiement::create([
            'bon_de_liaison_id' => $data['bon_de_liaison_id'],
            'caissier_id' => $request->user()->id,
            'mutuelle_id' => $data['mutuelle_id'] ?? null,
            'montant_total' => $data['montant_total'],
            'part_assuree' => $data['part_assuree'],
            'reste_a_charge' => $data['reste_a_charge'],
            'mode' => $data['mode'],
            'date' => now(),
        ]);

        // Génération automatique du reçu lié au paiement
        Recu::create([
            'paiement_id' => $paiement->id,
            'numero' => 'REC-' . now()->format('YmdHis'),
            'date' => now(),
        ]);

        return redirect()->route('caisse.index', [], 303)->with('success', 'Paiement enregistré.');
    }

    // Affiche un reçu imprimable (document financier — SANS médicaments ni diagnostic)
    public function recu(Paiement $paiement)
    {
        $paiement->load(['bonDeLiaison', 'mutuelle', 'caissier', 'recu']);

        return Inertia::render('Caisse/Recu', [
            'recu' => [
                'numero' => $paiement->recu?->numero,
                'date' => $paiement->date?->format('d/m/Y H:i'),
                'numero_bon' => $paiement->bonDeLiaison?->numero_unique,
                'caissier' => $paiement->caissier
                    ? $paiement->caissier->prenom . ' ' . $paiement->caissier->nom
                    : '—',
                'mutuelle' => $paiement->mutuelle?->nom,
                'montant_total' => (float) $paiement->montant_total,
                'part_assuree' => (float) $paiement->part_assuree,
                'reste_a_charge' => (float) $paiement->reste_a_charge,
                'mode' => $paiement->mode,
            ],
        ]);
    }

    // Liste des mutuelles ACTIVES proposées au caissier (id, nom, taux)
    private function listeMutuelles(): array
    {
        return Mutuelle::where('actif', true)
            ->orderBy('nom')
            ->get()
            ->map(fn (Mutuelle $m) => [
                'id' => $m->id,
                'nom' => $m->nom,
                'taux' => (float) $m->taux_base,
            ])
            ->toArray();
    }
}
