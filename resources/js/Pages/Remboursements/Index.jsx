import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function Index({ mutuelles }) {
    const fcfa = (n) => Number(n).toLocaleString('fr-FR') + ' FCFA';
    const totalGeneral = mutuelles.reduce((s, m) => s + m.total_a_rembourser, 0);

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Remboursements mutualistes</h2>}
        >
            <Head title="Remboursements" />
            <div className="py-10">
                <div className="mx-auto max-w-5xl space-y-6 sm:px-6 lg:px-8">

                    <div className="rounded-lg bg-white p-4 shadow-sm text-sm text-gray-600">
                        Montants pris en charge par chaque mutuelle, à réclamer auprès d'elles.
                    </div>

                    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50 text-left text-gray-600">
                            <tr>
                                <th className="px-4 py-3">Mutuelle</th>
                                <th className="px-4 py-3">Taux</th>
                                <th className="px-4 py-3">Nb paiements</th>
                                <th className="px-4 py-3">Total à rembourser</th>
                                <th className="px-4 py-3 text-right">Action</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                            {mutuelles.length === 0 && (
                                <tr><td colSpan="5" className="px-4 py-6 text-center text-gray-400">Aucun remboursement à ce jour.</td></tr>
                            )}
                            {mutuelles.map((m) => (
                                <tr key={m.id}>
                                    <td className="px-4 py-3 font-medium">{m.nom}</td>
                                    <td className="px-4 py-3">{m.taux} %</td>
                                    <td className="px-4 py-3">{m.nb_paiements}</td>
                                    <td className="px-4 py-3 font-semibold text-emerald-600">{fcfa(m.total_a_rembourser)}</td>
                                    <td className="px-4 py-3 text-right">
                                        <a href={'/remboursements/' + m.id}
                                           className="rounded bg-indigo-600 px-3 py-1 text-xs text-white">
                                            Voir le détail
                                        </a>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                            {mutuelles.length > 0 && (
                                <tfoot className="bg-gray-50">
                                <tr>
                                    <td className="px-4 py-3 font-semibold" colSpan="3">Total général</td>
                                    <td className="px-4 py-3 font-bold text-emerald-700">{fcfa(totalGeneral)}</td>
                                    <td></td>
                                </tr>
                                </tfoot>
                            )}
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
