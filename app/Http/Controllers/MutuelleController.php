<?php

namespace App\Http\Controllers;

use App\Models\Mutuelle;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MutuelleController extends Controller
{
    public function index()
    {
        $mutuelles = Mutuelle::orderBy('nom')
            ->get()
            ->map(fn (Mutuelle $m) => [
                'id' => $m->id,
                'nom' => $m->nom,
                'taux_base' => $m->taux_base,
            ]);

        return Inertia::render('Mutuelles/Index', [
            'mutuelles' => $mutuelles,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nom' => ['required', 'string', 'max:255', 'unique:mutuelles,nom'],
            'taux_base' => ['required', 'numeric', 'min:0', 'max:100'],
        ]);

        Mutuelle::create($data);

        return redirect()->route('mutuelles.index', [], 303)->with('success', 'Mutuelle ajoutée.');
    }

    public function update(Request $request, Mutuelle $mutuelle)
    {
        $data = $request->validate([
            'nom' => ['required', 'string', 'max:255', 'unique:mutuelles,nom,' . $mutuelle->id],
            'taux_base' => ['required', 'numeric', 'min:0', 'max:100'],
        ]);

        $mutuelle->update($data);

        return redirect()->route('mutuelles.index', [], 303)->with('success', 'Mutuelle modifiée.');
    }

    public function destroy(Mutuelle $mutuelle)
    {
        $mutuelle->delete();

        return redirect()->route('mutuelles.index', [], 303)->with('success', 'Mutuelle supprimée.');
    }
}
