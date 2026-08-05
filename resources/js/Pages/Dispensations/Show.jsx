import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function Show({ ordonnance }) {
    const [busy, setBusy] = useState(false);
    const form = useForm({});

    const dispenser = () => {
        if (busy) return;
        setBusy(true);
        form.post('/dispensations/' + ordonnance.id, {
            preserveScroll: true,
            onFinish: () => setBusy(false),
        });
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Dispensation — {ordonnance.numero}</h2>}
        >
            <Head title="Dispensation" />
            <div className="py-10">
                <div className="mx-auto max-w-5xl space-y-6 sm:px-6 lg:px-8">

                    {/* Infos patient */}
                    <div className="rounded-lg bg-white p-6 shadow-sm">
                        <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                            <div>
                                <div className="text-gray-500">Patient</div>
                                <div className="font-semibold">{ordonnance.patient}</div>
                            </div>
                            <div>
                                <div className="text-gray-500">Matricule</div>
                                <div className="font-mono">{ordonnance.matricule}</div>
                            </div>
                        </div>
                    </div>

                    {/* Médicaments à dispenser */}
                    <div className="rounded-lg bg-white p-6 shadow-sm">
                        <h3 className="mb-4 text-lg font-semibold">Médicaments à délivrer</h3>
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50 text-left text-gray-600">
                            <tr>
                                <th className="px-3 py-2">Médicament</th>
                                <th className="px-3 py-2">Posologie</th>
                                <th className="px-3 py-2">Quantité prescrite</th>
                                <th className="px-3 py-2">Stock disponible</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                            {ordonnance.lignes.map((l, i) => {
                                const insuffisant = l.stock_total < l.quantite_prescrite;
                                return (
                                    <tr key={i}>
                                        <td className="px-3 py-2 font-medium">{l.medicament}</td>
                                        <td className="px-3 py-2 text-gray-600">{l.posologie}</td>
                                        <td className="px-3 py-2">{l.quantite_prescrite}</td>
                                        <td className="px-3 py-2">
                                            <span className={insuffisant ? 'font-semibold text-red-600' : 'text-gray-800'}>
                                                {l.stock_total}
                                            </span>
                                            {insuffisant && (
                                                <span className="ml-2 text-xs text-red-600">⚠ insuffisant</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>

                        <div className="mt-6 flex items-center gap-3">
                            <button type="button" onClick={dispenser} disabled={busy}
                                    className="rounded bg-emerald-600 px-6 py-2 text-white hover:bg-emerald-700">
                                Valider la dispensation
                            </button>
                            <a href="/dispensations" className="text-sm text-gray-500 hover:underline">Annuler</a>
                        </div>
                        {form.errors.dispensation && (
                            <p className="mt-3 rounded bg-red-50 p-3 text-sm text-red-700">{form.errors.dispensation}</p>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
