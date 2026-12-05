import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function Admin({ stats, enRupture, stockFaible, topDispenses, bientotPerimes, seuil }) {
    const fcfa = (n) => Number(n).toLocaleString('fr-FR') + ' FCFA';

    // Petite carte de chiffre clé
    const Carte = ({ titre, valeur, couleur = 'text-gray-900', sousTitre }) => (
        <div className="rounded-lg bg-white p-5 shadow-sm">
            <div className="text-sm text-gray-500">{titre}</div>
            <div className={'mt-1 text-2xl font-bold ' + couleur}>{valeur}</div>
            {sousTitre && <div className="mt-1 text-xs text-gray-400">{sousTitre}</div>}
        </div>
    );

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Tableau de bord</h2>}
        >
            <Head title="Tableau de bord" />
            <div className="py-10">
                <div className="mx-auto max-w-7xl space-y-8 sm:px-6 lg:px-8">

                    {/* Cartes de chiffres clés */}
                    <div>
                        <h3 className="mb-3 text-lg font-semibold text-gray-700">Approvisionnement</h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <Carte titre="Médicaments référencés" valeur={stats.total_medicaments} />
                            <Carte titre="En rupture" valeur={stats.nb_rupture} couleur="text-red-600" sousTitre="Stock à zéro" />
                            <Carte titre="Stock faible" valeur={stats.nb_stock_faible} couleur="text-amber-600" sousTitre={'Sous ' + seuil + ' unités'} />
                            <Carte titre="Dispensations" valeur={stats.nb_dispensations} />
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-3 text-lg font-semibold text-gray-700">Activité</h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <Carte titre="Consultations" valeur={stats.nb_consultations} />
                            <Carte titre="Ordonnances" valeur={stats.nb_ordonnances} />
                            <Carte titre="Encaissé (patients)" valeur={fcfa(stats.total_encaisse)} couleur="text-emerald-600" />
                            <Carte titre="Pris en charge (mutuelles)" valeur={fcfa(stats.total_mutuelles)} couleur="text-indigo-600" />
                        </div>
                    </div>

                    {/* Médicaments à réapprovisionner */}
                    <div className="rounded-lg bg-white shadow-sm">
                        <h3 className="border-b px-4 py-3 text-lg font-semibold">À réapprovisionner</h3>
                        <div className="grid grid-cols-1 gap-6 p-4 lg:grid-cols-2">
                            {/* Ruptures */}
                            <div>
                                <h4 className="mb-2 text-sm font-semibold text-red-600">En rupture ({enRupture.length})</h4>
                                {enRupture.length === 0 ? (
                                    <p className="text-sm text-gray-400">Aucune rupture enregistrée.</p>
                                ) : (
                                    <ul className="divide-y divide-gray-100 text-sm">
                                        {enRupture.map((m, i) => (
                                            <li key={i} className="flex justify-between py-2">
                                                <span>{m.libelle}</span>
                                                <span className="font-semibold text-red-600">{m.stock}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                            {/* Stock faible */}
                            <div>
                                <h4 className="mb-2 text-sm font-semibold text-amber-600">Stock faible ({stockFaible.length})</h4>
                                {stockFaible.length === 0 ? (
                                    <p className="text-sm text-gray-400">Aucun stock faible.</p>
                                ) : (
                                    <ul className="divide-y divide-gray-100 text-sm">
                                        {stockFaible.map((m, i) => (
                                            <li key={i} className="flex justify-between py-2">
                                                <span>{m.libelle}</span>
                                                <span className="font-semibold text-amber-600">{m.stock}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Top médicaments dispensés */}
                    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                        <h3 className="border-b px-4 py-3 text-lg font-semibold">Médicaments les plus dispensés</h3>
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50 text-left text-gray-600">
                            <tr>
                                <th className="px-4 py-3">Médicament</th>
                                <th className="px-4 py-3 text-right">Quantité totale dispensée</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                            {topDispenses.length === 0 && (
                                <tr><td colSpan="2" className="px-4 py-6 text-center text-gray-400">Aucune dispensation.</td></tr>
                            )}
                            {topDispenses.map((m, i) => (
                                <tr key={i}>
                                    <td className="px-4 py-3">{m.libelle}</td>
                                    <td className="px-4 py-3 text-right font-semibold">{m.total}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Lots proches de la péremption */}
                    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                        <h3 className="border-b px-4 py-3 text-lg font-semibold">Lots proches de la péremption (90 jours)</h3>
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50 text-left text-gray-600">
                            <tr>
                                <th className="px-4 py-3">Médicament</th>
                                <th className="px-4 py-3">Lot</th>
                                <th className="px-4 py-3">Quantité</th>
                                <th className="px-4 py-3">Péremption</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                            {bientotPerimes.length === 0 && (
                                <tr><td colSpan="4" className="px-4 py-6 text-center text-gray-400">Aucun lot proche de la péremption.</td></tr>
                            )}
                            {bientotPerimes.map((s, i) => (
                                <tr key={i}>
                                    <td className="px-4 py-3">{s.libelle}</td>
                                    <td className="px-4 py-3 font-mono">{s.lot}</td>
                                    <td className="px-4 py-3">{s.quantite}</td>
                                    <td className="px-4 py-3 text-amber-700">{s.date_peremption}</td>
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
