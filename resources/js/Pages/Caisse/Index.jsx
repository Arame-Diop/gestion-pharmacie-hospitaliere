import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ paiements, mutuelles }) {
    const { props } = usePage();
    const bon = props.flash?.bon ?? null;
    const [busy, setBusy] = useState(false);

    // Mutuelle choisie par le caissier (id) — '' = aucune
    const [mutuelleId, setMutuelleId] = useState('');
    const [mode, setMode] = useState('especes');

    const rechercheForm = useForm({ numero: '' });

    const paiementForm = useForm({
        bon_de_liaison_id: '',
        mutuelle_id: '',
        montant_total: '',
        part_assuree: '',
        reste_a_charge: '',
        mode: 'especes',
    });

    const rechercher = () => {
        if (busy) return;
        setBusy(true);
        setMutuelleId(''); // réinitialise la mutuelle à chaque nouvelle recherche
        rechercheForm.post('/caisse/rechercher', {
            preserveScroll: true,
            onFinish: () => setBusy(false),
        });
    };

    // Calcul de la quote-part selon la mutuelle choisie
    const taux = mutuelleId
        ? (mutuelles.find((m) => String(m.id) === String(mutuelleId))?.taux ?? 0)
        : 0;
    const montantTotal = bon ? Number(bon.montant_total) : 0;
    const partAssuree = Math.round((montantTotal * taux) / 100 * 100) / 100;
    const resteACharge = Math.round((montantTotal - partAssuree) * 100) / 100;

    const payer = () => {
        if (busy || !bon) return;
        setBusy(true);
        paiementForm.transform(() => ({
            bon_de_liaison_id: bon.id,
            mutuelle_id: mutuelleId || null,
            montant_total: montantTotal,
            part_assuree: partAssuree,
            reste_a_charge: resteACharge,
            mode: mode,
        }));
        paiementForm.post('/caisse/payer', {
            preserveScroll: true,
            onSuccess: () => {
                rechercheForm.reset();
                setMutuelleId('');
                setMode('especes');
            },
            onFinish: () => setBusy(false),
        });
    };

    const fcfa = (n) => Number(n).toLocaleString('fr-FR') + ' FCFA';

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Caisse</h2>}
        >
            <Head title="Caisse" />
            <div className="py-10">
                <div className="mx-auto max-w-7xl space-y-8 sm:px-6 lg:px-8">

                    {/* Recherche du bon */}
                    <div className="rounded-lg bg-white p-6 shadow-sm">
                        <h3 className="mb-4 text-lg font-semibold">Rechercher un bon de liaison</h3>
                        <div className="flex gap-3">
                            <input
                                className="w-full max-w-md rounded border-gray-300"
                                placeholder="Numéro du bon (ex. BL-...)"
                                value={rechercheForm.data.numero}
                                onChange={(e) => rechercheForm.setData('numero', e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Enter') rechercher(); }}
                            />
                            <button type="button" onClick={rechercher} disabled={busy}
                                    className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700">
                                Rechercher
                            </button>
                        </div>
                        {rechercheForm.errors.numero && (
                            <p className="mt-2 text-sm text-red-600">{rechercheForm.errors.numero}</p>
                        )}
                    </div>

                    {/* Détail du bon trouvé + encaissement */}
                    {bon && (
                        <div className="rounded-lg bg-white p-6 shadow-sm">
                            <h3 className="mb-4 text-lg font-semibold">Bon {bon.numero}</h3>

                            {/* Sélecteur de mutuelle */}
                            <div className="mb-4 max-w-md">
                                <label className="block text-sm text-gray-600">Mutuelle (carte présentée par le patient)</label>
                                <select className="mt-1 w-full rounded border-gray-300"
                                        value={mutuelleId}
                                        onChange={(e) => setMutuelleId(e.target.value)}>
                                    <option value="">Aucune (paiement intégral)</option>
                                    {mutuelles.map((m) => (
                                        <option key={m.id} value={m.id}>{m.nom} ({m.taux}%)</option>
                                    ))}
                                </select>
                            </div>

                            {/* Récapitulatif du calcul */}
                            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                                <div>
                                    <div className="text-gray-500">Montant total</div>
                                    <div className="font-semibold">{fcfa(montantTotal)}</div>
                                </div>
                                <div>
                                    <div className="text-gray-500">Prise en charge</div>
                                    <div className="font-semibold">{taux}%</div>
                                </div>
                                <div>
                                    <div className="text-gray-500">Part assurée (mutuelle)</div>
                                    <div className="font-semibold text-emerald-600">{fcfa(partAssuree)}</div>
                                </div>
                                <div>
                                    <div className="text-gray-500">Reste à charge (patient)</div>
                                    <div className="font-semibold text-red-600">{fcfa(resteACharge)}</div>
                                </div>
                            </div>

                            <div className="mt-4 flex items-end gap-3">
                                <div>
                                    <label className="block text-sm text-gray-600">Mode de paiement</label>
                                    <select className="mt-1 rounded border-gray-300" value={mode}
                                            onChange={(e) => setMode(e.target.value)}>
                                        <option value="especes">Espèces</option>
                                        <option value="mobile_money">Mobile Money</option>
                                        <option value="carte">Carte</option>
                                    </select>
                                </div>
                                <button type="button" onClick={payer} disabled={busy}
                                        className="rounded bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700">
                                    Encaisser {fcfa(resteACharge)}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Derniers paiements */}
                    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                        <h3 className="border-b px-4 py-3 text-lg font-semibold">Derniers paiements</h3>
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50 text-left text-gray-600">
                            <tr>
                                <th className="px-4 py-3">Bon</th>
                                <th className="px-4 py-3">Mutuelle</th>
                                <th className="px-4 py-3">Montant total</th>
                                <th className="px-4 py-3">Part assurée</th>
                                <th className="px-4 py-3">Reste à charge</th>
                                <th className="px-4 py-3">Mode</th>
                                <th className="px-4 py-3">Date</th>
                                <th className="px-4 py-3 text-right">Reçu</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                            {paiements.length === 0 && (
                                <tr><td colSpan="8" className="px-4 py-6 text-center text-gray-400">Aucun paiement.</td></tr>
                            )}
                            {paiements.map((p) => (
                                <tr key={p.id}>
                                    <td className="px-4 py-3 font-mono">{p.numero_bon}</td>
                                    <td className="px-4 py-3">{p.mutuelle ?? 'Aucune'}</td>
                                    <td className="px-4 py-3">{fcfa(p.montant_total)}</td>
                                    <td className="px-4 py-3 text-emerald-600">{fcfa(p.part_assuree)}</td>
                                    <td className="px-4 py-3 text-red-600">{fcfa(p.reste_a_charge)}</td>
                                    <td className="px-4 py-3">{p.mode}</td>
                                    <td className="px-4 py-3">{p.date}</td>
                                    <td className="px-4 py-3 text-right">
                                        {p.a_recu ? (
                                            <a href={'/caisse/recu/' + p.id}
                                               className="rounded bg-indigo-600 px-3 py-1 text-xs text-white">
                                                Reçu
                                            </a>
                                        ) : (
                                            <span className="text-xs text-gray-400">—</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
