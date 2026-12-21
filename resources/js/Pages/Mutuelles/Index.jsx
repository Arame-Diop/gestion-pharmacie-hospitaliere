import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ mutuelles }) {
    const [editId, setEditId] = useState(null);
    const [busy, setBusy] = useState(false);

    const form = useForm({ nom: '', taux_base: '' });

    const resetForm = () => {
        form.reset();
        form.clearErrors();
        setEditId(null);
    };

    const submit = () => {
        if (busy || form.processing) return;
        const id = editId;
        setBusy(true);
        if (id) {
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post('/mutuelles/' + id, {
                preserveScroll: true,
                onSuccess: resetForm,
                onFinish: () => setBusy(false),
            });
        } else {
            form.transform((data) => ({ ...data }));
            form.post('/mutuelles', {
                preserveScroll: true,
                onSuccess: resetForm,
                onFinish: () => setBusy(false),
            });
        }
    };

    const startEdit = (m) => {
        setEditId(m.id);
        form.setData({ nom: m.nom ?? '', taux_base: m.taux_base ?? '' });
    };

    // Désactive ou réactive la mutuelle (aucune suppression)
    const basculer = (m) => {
        if (busy || !m || !m.id) return;
        const question = m.actif
            ? 'Désactiver la mutuelle « ' + m.nom + ' » ? Elle ne sera plus appliquée aux nouveaux paiements.'
            : 'Réactiver la mutuelle « ' + m.nom + ' » ?';
        if (!confirm(question)) return;
        setBusy(true);
        router.patch('/mutuelles/' + m.id + '/actif', {}, {
            preserveScroll: true,
            onFinish: () => setBusy(false),
        });
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Gestion des mutuelles</h2>}
        >
            <Head title="Mutuelles" />
            <div className="py-10">
                <div className="mx-auto max-w-4xl space-y-8 sm:px-6 lg:px-8">

                    {/* Formulaire création / modification */}
                    <div className="rounded-lg bg-white p-6 shadow-sm">
                        <h3 className="mb-4 text-lg font-semibold">
                            {editId ? 'Modifier la mutuelle' : 'Ajouter une mutuelle'}
                        </h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div className="sm:col-span-2">
                                <label className="block text-sm text-gray-600">Nom de la mutuelle</label>
                                <input className="mt-1 w-full rounded border-gray-300" value={form.data.nom}
                                       onChange={(e) => form.setData('nom', e.target.value)} />
                                {form.errors.nom && <p className="text-sm text-red-600">{form.errors.nom}</p>}
                            </div>
                            <div>
                                <label className="block text-sm text-gray-600">Taux de prise en charge (%)</label>
                                <input type="number" step="0.01" min="0" max="100"
                                       className="mt-1 w-full rounded border-gray-300" value={form.data.taux_base}
                                       onChange={(e) => form.setData('taux_base', e.target.value)} />
                                {form.errors.taux_base && <p className="text-sm text-red-600">{form.errors.taux_base}</p>}
                            </div>
                        </div>
                        <div className="mt-4 flex gap-2">
                            <button type="button" onClick={submit} disabled={busy || form.processing}
                                    className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700">
                                {editId ? 'Enregistrer' : 'Ajouter'}
                            </button>
                            {editId && (
                                <button type="button" onClick={resetForm}
                                        className="rounded bg-gray-200 px-4 py-2 text-gray-700">Annuler</button>
                            )}
                        </div>
                    </div>

                    {/* Tableau des mutuelles */}
                    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50 text-left text-gray-600">
                            <tr>
                                <th className="px-4 py-3">Nom</th>
                                <th className="px-4 py-3">Taux de prise en charge</th>
                                <th className="px-4 py-3">Statut</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                            {mutuelles.length === 0 && (
                                <tr><td colSpan="4" className="px-4 py-6 text-center text-gray-400">Aucune mutuelle.</td></tr>
                            )}
                            {mutuelles.map((m) => (
                                <tr key={m.id} className={m.actif ? '' : 'bg-gray-50 text-gray-400'}>
                                    <td className="px-4 py-3 font-medium">{m.nom}</td>
                                    <td className="px-4 py-3">{m.taux_base} %</td>
                                    <td className="px-4 py-3">
                                        {m.actif ? (
                                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">Active</span>
                                        ) : (
                                            <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600">Inactive</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-end gap-2">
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
        </AuthenticatedLayout>
    );
}
