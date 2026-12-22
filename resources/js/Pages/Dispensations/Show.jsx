import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function Show({ ordonnance }) {
    const [busy, setBusy] = useState(false);

    // Par défaut : délivré si le stock suffit, indisponible sinon
    const form = useForm({
        lignes: ordonnance.lignes.map((l) => ({
            ligne_id: l.id,
            delivre: l.stock_total >= l.quantite_prescrite,
        })),
    });

    const choisir = (index, valeur) => {
        const copie = [...form.data.lignes];
        copie[index] = { ...copie[index], delivre: valeur };
        form.setData('lignes', copie);
    };

    const delivrees = ordonnance.lignes.filter((_, i) => form.data.lignes[i].delivre);
    const indisponibles = ordonnance.lignes.filter((_, i) => !form.data.lignes[i].delivre);
    const total = delivrees.reduce((somme, l) => somme + l.quantite_prescrite * l.prix_unitaire, 0);

    const valider = () => {
        if (busy) return;
        if (delivrees.length === 0) {
            alert('Aucun médicament n\'est délivré. Laissez l\'ordonnance en attente.');
            return;
        }
        let message = 'Confirmer la dispensation ?';
        if (indisponibles.length > 0) {
            message += '\n\nNon délivrés (le patient devra les chercher ailleurs) :\n- '
                + indisponibles.map((l) => l.medicament).join('\n- ');
        }
        if (!confirm(message)) return;
        setBusy(true);
        form.clearErrors();
        form.post('/dispensations/' + ordonnance.id, {
            preserveScroll: true,
            onFinish: () => setBusy(false),
        });
    };

    const erreurs = Object.entries(form.errors);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Dispensation — ordonnance {ordonnance.numero}
                    </h2>
                    <a href="/dispensations" className="rounded bg-gray-600 px-3 py-1.5 text-xs text-white hover:bg-gray-700">
                        Retour à la liste
                    </a>
                </div>
            }
        >
            <Head title="Dispensation" />
            <div className="py-10">
                <div className="mx-auto max-w-5xl space-y-6 sm:px-6 lg:px-8">

                    {/* Informations sur l'ordonnance */}
                    <div className="rounded-lg bg-white p-6 shadow-sm">
                        <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-4">
                            <div>
                                <p className="text-gray-500">Patient</p>
                                <p className="font-semibold">{ordonnance.patient}</p>
                            </div>
                            <div>
                                <p className="text-gray-500">Matricule</p>
                                <p className="font-mono">{ordonnance.matricule}</p>
                            </div>
                            <div>
                                <p className="text-gray-500">Date de l'ordonnance</p>
                                <p>{ordonnance.date}</p>
                            </div>
                            <div>
                                <p className="text-gray-500">Mutuelle</p>
                                <p>{ordonnance.mutuelle ? ordonnance.mutuelle + ' (' + ordonnance.taux + ' %)' : 'Aucune'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Médicaments : délivré ou indisponible */}
                    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50 text-left text-gray-600">
                            <tr>
                                <th className="px-4 py-3">Médicament</th>
                                <th className="px-4 py-3">Posologie</th>
                                <th className="px-4 py-3">Quantité</th>
                                <th className="px-4 py-3">Stock</th>
                                <th className="px-4 py-3">Prix unitaire</th>
                                <th className="px-4 py-3 text-right">Décision</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                            {ordonnance.lignes.map((l, i) => {
                                const stockSuffisant = l.stock_total >= l.quantite_prescrite;
                                const delivre = form.data.lignes[i].delivre;
                                return (
                                    <tr key={l.id} className={delivre ? '' : 'bg-red-50'}>
                                        <td className="px-4 py-3 font-medium">{l.medicament}</td>
                                        <td className="px-4 py-3">{l.posologie}</td>
                                        <td className="px-4 py-3">{l.quantite_prescrite}</td>
                                        <td className="px-4 py-3">
                                            <span className={stockSuffisant ? 'text-emerald-600' : 'font-semibold text-red-600'}>
                                                {l.stock_total}
                                            </span>
                                            {!stockSuffisant && (
                                                <span className="block text-xs text-red-600">Stock insuffisant</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">{l.prix_unitaire} FCFA</td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                <button type="button"
                                                        disabled={!stockSuffisant}
                                                        onClick={() => choisir(i, true)}
                                                        className={'rounded px-3 py-1 text-xs ' +
                                                            (delivre ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-700') +
                                                            (!stockSuffisant ? ' cursor-not-allowed opacity-40' : '')}>
                                                    Délivrer
                                                </button>
                                                <button type="button"
                                                        onClick={() => choisir(i, false)}
                                                        className={'rounded px-3 py-1 text-xs ' +
                                                            (!delivre ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-700')}>
                                                    Indisponible
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>

                    {/* Récapitulatif */}
                    <div className="rounded-lg bg-white p-6 shadow-sm">
                        <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                            <div>
                                <p className="text-gray-500">Médicaments délivrés</p>
                                <p className="text-lg font-semibold text-emerald-700">{delivrees.length}</p>
                            </div>
                            <div>
                                <p className="text-gray-500">Médicaments indisponibles</p>
                                <p className="text-lg font-semibold text-red-600">{indisponibles.length}</p>
                            </div>
                            <div>
                                <p className="text-gray-500">Total à payer (avant mutuelle)</p>
                                <p className="text-lg font-semibold">{total.toLocaleString('fr-FR')} FCFA</p>
                            </div>
                        </div>

                        {indisponibles.length > 0 && (
                            <p className="mt-3 text-sm text-red-700">
                                À signaler au patient, à chercher ailleurs : {indisponibles.map((l) => l.medicament).join(', ')}.
                            </p>
                        )}

                        {erreurs.length > 0 && (
                            <div className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">
                                <p className="font-semibold">La dispensation a échoué :</p>
                                <ul className="ml-5 list-disc">
                                    {erreurs.map(([champ, message]) => (
                                        <li key={champ}>{message}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <div className="mt-6">
                            <button type="button" onClick={valider} disabled={busy}
                                    className="rounded bg-emerald-600 px-6 py-2 text-white hover:bg-emerald-700 disabled:opacity-50">
                                Valider la dispensation
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
