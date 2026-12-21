import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ medicaments }) {
    const [editId, setEditId] = useState(null);
    const [stockFor, setStockFor] = useState(null);
    const [busy, setBusy] = useState(false);

    const form = useForm({ code: '', libelle: '', forme: '', prix_unitaire: '' });
    const stockForm = useForm({ type: 'entree', quantite: '', lot: '', date_peremption: '' });

    const resetForm = () => {
        form.reset();
        form.clearErrors();
        setEditId(null);
    };

    const submitMedicament = () => {
        if (busy || form.processing) return;
        const id = editId;
        setBusy(true);
        if (id) {
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post('/medicaments/' + id, {
                preserveScroll: true,
                onSuccess: resetForm,
                onFinish: () => setBusy(false),
            });
        } else {
            form.transform((data) => ({ ...data }));
            form.post('/medicaments', {
                preserveScroll: true,
                onSuccess: resetForm,
                onFinish: () => setBusy(false),
            });
        }
    };

    const startEdit = (m) => {
        setEditId(m.id);
        form.setData({
            code: m.code ?? '',
            libelle: m.libelle ?? '',
            forme: m.forme ?? '',
            prix_unitaire: m.prix_unitaire ?? '',
        });
    };

    // Désactive ou réactive le médicament (aucune suppression)
    const basculer = (m) => {
        if (busy || !m || !m.id) return;
        const question = m.actif
            ? 'Désactiver « ' + m.libelle + ' » ? Il ne sera plus proposé pour les prescriptions.'
            : 'Réactiver « ' + m.libelle + ' » ?';
        if (!confirm(question)) return;
        setBusy(true);
        router.patch('/medicaments/' + m.id + '/actif', {}, {
            preserveScroll: true,
            onFinish: () => setBusy(false),
        });
    };

    const submitStock = () => {
        if (busy) return;
        setBusy(true);
        const suffixe = stockForm.data.type === 'entree' ? 'entree' : 'sortie';
        stockForm.post('/medicaments/' + stockFor.id + '/' + suffixe, {
            preserveScroll: true,
            onSuccess: () => { stockForm.reset(); setStockFor(null); },
            onFinish: () => setBusy(false),
        });
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Médicaments & Stock</h2>}
        >
            <Head title="Médicaments" />
            <div className="py-10">
                <div className="mx-auto max-w-7xl space-y-8 sm:px-6 lg:px-8">

                    <div className="rounded-lg bg-white p-6 shadow-sm">
                        <h3 className="mb-4 text-lg font-semibold">
                            {editId ? 'Modifier le médicament' : 'Ajouter un médicament'}
                        </h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
                            <div>
                                <label className="block text-sm text-gray-600">Code</label>
                                <input className="mt-1 w-full rounded border-gray-300" value={form.data.code}
                                       onChange={(e) => form.setData('code', e.target.value)} />
                                {form.errors.code && <p className="text-sm text-red-600">{form.errors.code}</p>}
                            </div>
                            <div>
                                <label className="block text-sm text-gray-600">Libellé</label>
                                <input className="mt-1 w-full rounded border-gray-300" value={form.data.libelle}
                                       onChange={(e) => form.setData('libelle', e.target.value)} />
                                {form.errors.libelle && <p className="text-sm text-red-600">{form.errors.libelle}</p>}
                            </div>
                            <div>
                                <label className="block text-sm text-gray-600">Forme</label>
                                <input className="mt-1 w-full rounded border-gray-300" value={form.data.forme}
                                       onChange={(e) => form.setData('forme', e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-600">Prix unitaire (FCFA)</label>
                                <input type="number" step="0.01" className="mt-1 w-full rounded border-gray-300"
                                       value={form.data.prix_unitaire}
                                       onChange={(e) => form.setData('prix_unitaire', e.target.value)} />
                                {form.errors.prix_unitaire && <p className="text-sm text-red-600">{form.errors.prix_unitaire}</p>}
                            </div>
                            <div className="flex items-end gap-2">
                                <button type="button" onClick={submitMedicament} disabled={busy || form.processing}
                                        className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700">
                                    {editId ? 'Enregistrer' : 'Ajouter'}
                                </button>
                                {editId && (
                                    <button type="button" onClick={resetForm}
                                            className="rounded bg-gray-200 px-4 py-2 text-gray-700">
                                        Annuler
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50 text-left text-gray-600">
                            <tr>
                                <th className="px-4 py-3">Code</th>
                                <th className="px-4 py-3">Libellé</th>
                                <th className="px-4 py-3">Forme</th>
                                <th className="px-4 py-3">Prix</th>
                                <th className="px-4 py-3">Stock total</th>
                                <th className="px-4 py-3">Statut</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                            {medicaments.length === 0 && (
                                <tr><td colSpan="7" className="px-4 py-6 text-center text-gray-400">Aucun médicament.</td></tr>
                            )}
                            {medicaments.map((m) => (
                                <tr key={m.id} className={m.actif ? '' : 'bg-gray-50 text-gray-400'}>
                                    <td className="px-4 py-3 font-mono">{m.code}</td>
                                    <td className="px-4 py-3">{m.libelle}</td>
                                    <td className="px-4 py-3">{m.forme}</td>
                                    <td className="px-4 py-3">{m.prix_unitaire} FCFA</td>
                                    <td className="px-4 py-3">
                                            <span className={m.actif && m.stock_total <= 10 ? 'font-semibold text-red-600' : ''}>
                                                {m.stock_total}
                                            </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        {m.actif ? (
                                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">Actif</span>
                                        ) : (
                                            <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600">Inactif</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => setStockFor(m)} className="rounded bg-emerald-600 px-2 py-1 text-xs text-white">Stock</button>
                                            <button onClick={() => startEdit(m)} className="rounded bg-amber-500 px-2 py-1 text-xs text-white">Modifier</button>
                                            {m.actif ? (
                                                <button onClick={() => basculer(m)} className="rounded bg-red-600 px-2 py-1 text-xs text-white">Désactiver</button>
                                            ) : (
                                                <button onClick={() => basculer(m)} className="rounded bg-indigo-600 px-2 py-1 text-xs text-white">Réactiver</button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {stockFor && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
                        <h3 className="mb-4 text-lg font-semibold">Mouvement de stock — {stockFor.libelle}</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-600">Type</label>
                                <select className="mt-1 w-full rounded border-gray-300" value={stockForm.data.type}
                                        onChange={(e) => stockForm.setData('type', e.target.value)}>
                                    <option value="entree">Entrée (réception)</option>
                                    <option value="sortie">Sortie (dispensation)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-gray-600">Quantité</label>
                                <input type="number" min="1" className="mt-1 w-full rounded border-gray-300"
                                       value={stockForm.data.quantite}
                                       onChange={(e) => stockForm.setData('quantite', e.target.value)} />
                                {stockForm.errors.quantite && <p className="text-sm text-red-600">{stockForm.errors.quantite}</p>}
                            </div>
                            {stockForm.data.type === 'entree' && (
                                <>
                                    <div>
                                        <label className="block text-sm text-gray-600">Lot</label>
                                        <input className="mt-1 w-full rounded border-gray-300" value={stockForm.data.lot}
                                               onChange={(e) => stockForm.setData('lot', e.target.value)} />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-600">Date de péremption</label>
                                        <input type="date" className="mt-1 w-full rounded border-gray-300"
                                               value={stockForm.data.date_peremption}
                                               onChange={(e) => stockForm.setData('date_peremption', e.target.value)} />
                                    </div>
                                </>
                            )}
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => { stockForm.reset(); setStockFor(null); }}
                                        className="rounded bg-gray-200 px-4 py-2 text-gray-700">Fermer</button>
                                <button type="button" onClick={submitStock} disabled={busy || stockForm.processing}
                                        className="rounded bg-indigo-600 px-4 py-2 text-white">Valider</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
