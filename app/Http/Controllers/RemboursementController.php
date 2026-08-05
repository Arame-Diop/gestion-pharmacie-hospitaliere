<?php

namespace App\Http\Controllers;

use App\Models\Mutuelle;
use App\Models\Paiement;
use Illuminate\Http\Request;
use Inertia\Inertia;

class RemboursementController extends Controller
{
    // Vue d'ensemble : par mutuelle, le total des parts assurées à rembourser
    public function index()
    {
        // On regroupe les paiements par mutuelle (uniquement ceux avec une mutuelle et une part assurée > 0)
        $mutuelles = Mutuelle::orderBy('nom')
            ->get()
            ->map(function (Mutuelle $m) {
                $paiements = Paiement::where('mutuelle_id', $m->id)->get();
                return [
                    'id' => $m->id,
                    'nom' => $m->nom,
                    'taux' => (float) $m->taux_base,
                    'nb_paiements' => $paiements->count(),
                    'total_a_rembourser' => (float) $paiements->sum('part_assuree'),
                ];
            })
            ->filter(fn ($m) => $m['nb_paiements'] > 0)
            ->values();

        return Inertia::render('Remboursements/Index', [
            'mutuelles' => $mutuelles,
        ]);
    }

    // Détail des paiements pris en charge par une mutuelle donnée
    public function show(Mutuelle $mutuelle)
    {
        $paiements = Paiement::with('bonDeLiaison')
            ->where('mutuelle_id', $mutuelle->id)
            ->orderByDesc('date')
            ->get()
            ->map(fn (Paiement $p) => [
                'id' => $p->id,
                'numero_bon' => $p->bonDeLiaison?->numero_unique,
                'montant_total' => (float) $p->montant_total,
                'part_assuree' => (float) $p->part_assuree,
                'reste_a_charge' => (float) $p->reste_a_charge,
                'date' => $p->date?->format('d/m/Y H:i'),
            ]);

        return Inertia::render('Remboursements/Show', [
            'mutuelle' => [
                'id' => $mutuelle->id,
                'nom' => $mutuelle->nom,
                'taux' => (float) $mutuelle->taux_base,
            ],
            'paiements' => $paiements,
            'total' => (float) $paiements->sum('part_assuree'),
        ]);
    }
}
