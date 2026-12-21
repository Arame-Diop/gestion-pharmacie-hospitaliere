<?php

namespace App\Http\Controllers;

use App\Models\Medicament;
use App\Models\Stock;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class MedicamentController extends Controller
{
    public function index()
    {
        // Tous les médicaments, actifs et inactifs, sont listés pour le pharmacien et l'administrateur
        $medicaments = Medicament::with('stocks')
            ->orderByDesc('actif')
            ->orderBy('libelle')
            ->get()
            ->map(fn (Medicament $m) => [
                'id' => $m->id,
                'code' => $m->code,
                'libelle' => $m->libelle,
                'forme' => $m->forme,
                'prix_unitaire' => $m->prix_unitaire,
                'actif' => (bool) $m->actif,
                'stock_total' => (int) $m->stocks->sum('quantite'),
                'lots' => $m->stocks->map(fn (Stock $s) => [
                    'id' => $s->id,
                    'lot' => $s->lot,
                    'quantite' => (int) $s->quantite,
                    'date_peremption' => optional($s->date_peremption)->format('Y-m-d'),
                ])->values(),
            ]);

        return Inertia::render('Medicaments/Index', [
            'medicaments' => $medicaments,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:50', 'unique:medicaments,code'],
            'libelle' => ['required', 'string', 'max:255'],
            'forme' => ['nullable', 'string', 'max:100'],
            'prix_unitaire' => ['required', 'numeric', 'min:0'],
        ]);

        Medicament::create($data);

        return redirect()->route('medicaments.index', [], 303)->with('success', 'Médicament ajouté.');
    }

    public function update(Request $request, Medicament $medicament)
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:50', Rule::unique('medicaments', 'code')->ignore($medicament->id)],
            'libelle' => ['required', 'string', 'max:255'],
            'forme' => ['nullable', 'string', 'max:100'],
            'prix_unitaire' => ['required', 'numeric', 'min:0'],
        ]);

        $medicament->update($data);

        return redirect()->route('medicaments.index', [], 303)->with('success', 'Médicament modifié.');
    }

    // Désactive ou réactive un médicament (aucune suppression : l'historique est conservé)
    public function basculerActif(Medicament $medicament)
    {
        $medicament->update(['actif' => ! $medicament->actif]);

        return redirect()->route('medicaments.index', [], 303)->with(
            'success',
            $medicament->actif ? 'Médicament réactivé.' : 'Médicament désactivé.'
        );
    }

    // Entrée de stock : ajoute un lot au médicament
    public function entreeStock(Request $request, Medicament $medicament)
    {
        $data = $request->validate([
            'quantite' => ['required', 'integer', 'min:1'],
            'lot' => ['nullable', 'string', 'max:100'],
            'date_peremption' => ['nullable', 'date'],
        ]);

        $medicament->stocks()->create($data);

        return redirect()->route('medicaments.index', [], 303)->with('success', 'Entrée de stock enregistrée.');
    }

    // Sortie de stock : retire des unités (en commençant par le lot qui périme le plus tôt)
    public function sortieStock(Request $request, Medicament $medicament)
    {
        $data = $request->validate([
            'quantite' => ['required', 'integer', 'min:1'],
        ]);

        $quantite = $data['quantite'];
        $disponible = (int) $medicament->stocks()->sum('quantite');

        if ($quantite > $disponible) {
            return back()->withErrors([
                'quantite' => "Stock insuffisant : seulement {$disponible} unité(s) disponible(s).",
            ]);
        }

        $lots = $medicament->stocks()
            ->where('quantite', '>', 0)
            ->orderByRaw('date_peremption IS NULL, date_peremption ASC')
            ->get();

        $reste = $quantite;
        foreach ($lots as $lot) {
            if ($reste <= 0) {
                break;
            }
            $retire = min($lot->quantite, $reste);
            $lot->quantite -= $retire;
            $lot->save();
            $reste -= $retire;
        }

        return redirect()->route('medicaments.index', [], 303)->with('success', 'Sortie de stock enregistrée.');
    }
}
