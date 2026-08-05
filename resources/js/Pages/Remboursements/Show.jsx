import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import LogoHopital from '@/Components/LogoHopital';

export default function Show({ mutuelle, paiements, total }) {
    const fcfa = (n) => Number(n).toLocaleString('fr-FR') + ' FCFA';
    const imprimer = () => window.print();
    const aujourdhui = new Date().toLocaleDateString('fr-FR');

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Remboursements — {mutuelle.nom}</h2>}
        >
            <Head title={'Remboursements ' + mutuelle.nom} />
            <div className="py-10">
                <div className="mx-auto max-w-5xl space-y-6 sm:px-6 lg:px-8">

                    <div className="flex items-center justify-between no-print">
                        <Link href="/remboursements" className="text-sm text-indigo-600 hover:underline">
                            ← Retour à la liste
                        </Link>
                        <button onClick={imprimer}
                                className="rounded bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700">
                            Imprimer l'état / PDF
                        </button>
                    </div>

                    <div id="etat">

                        {/* En-tête avec logo */}
                        <div className="mb-6 border-b-2 border-gray-800 pb-4">
                            <LogoHopital />
                            <p className="mt-2 text-center text-base font-semibold text-gray-800">
                                État des remboursements — {mutuelle.nom}
                            </p>
                            <p className="text-center text-xs text-gray-500">
                                Taux de prise en charge : {mutuelle.taux} % — Édité le {aujourdhui}
                            </p>
                        </div>

                        <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm">
                            Total à réclamer à <strong>{mutuelle.nom}</strong> :{' '}
                            <span className="text-lg font-bold text-emerald-700">{fcfa(total)}</span>
                            <span className="ml-2 text-gray-600">({paiements.length} paiement(s))</span>
                        </div>

                        <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                            <table className="min-w-full divide-y divide-gray-200 text-sm">
                                <thead className="bg-gray-50 text-left text-gray-600">
                                <tr>
                                    <th className="px-4 py-3">Bon de liaison</th>
                                    <th className="px-4 py-3">Montant total</th>
                                    <th className="px-4 py-3">Part mutuelle</th>
                                    <th className="px-4 py-3">Reste patient</th>
                                    <th className="px-4 py-3">Date</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                {paiements.length === 0 && (
                                    <tr><td colSpan="5" className="px-4 py-6 text-center text-gray-400">Aucun paiement.</td></tr>
                                )}
                                {paiements.map((p) => (
                                    <tr key={p.id}>
                                        <td className="px-4 py-3 font-mono">{p.numero_bon}</td>
                                        <td className="px-4 py-3">{fcfa(p.montant_total)}</td>
                                        <td className="px-4 py-3 font-semibold text-emerald-600">{fcfa(p.part_assuree)}</td>
                                        <td className="px-4 py-3 text-gray-500">{fcfa(p.reste_a_charge)}</td>
                                        <td className="px-4 py-3">{p.date}</td>
                                    </tr>
                                ))}
                                </tbody>
                                {paiements.length > 0 && (
                                    <tfoot className="bg-gray-50">
                                    <tr>
                                        <td className="px-4 py-3 font-semibold">Total</td>
                                        <td></td>
                                        <td className="px-4 py-3 font-bold text-emerald-700">{fcfa(total)}</td>
                                        <td colSpan="2"></td>
                                    </tr>
                                    </tfoot>
                                )}
                            </table>
                        </div>

                        <div className="mt-12 flex justify-end">
                            <div className="text-center">
                                <div className="mb-1 h-16 w-56 border-b border-gray-400"></div>
                                <p className="text-sm text-gray-600">Cachet et signature — Administration</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                @media print {
                    body * { visibility: hidden; }
                    #etat, #etat * { visibility: visible; }
                    #etat {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                    }
                    .no-print { display: none !important; }
                    #etat .shadow-sm { box-shadow: none !important; }
                }
            `}</style>
        </AuthenticatedLayout>
    );
}
