import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ ordonnances }) {
    const { props } = usePage();
    const bonGenere = props.flash?.bon_genere ?? null;
    const [recherche, setRecherche] = useState('');

    // Filtrage par nom du patient OU matricule
    const filtrees = ordonnances.filter((o) => {
        const texte = (o.patient + ' ' + (o.matricule ?? '')).toLowerCase();
        return texte.includes(recherche.toLowerCase());
    });

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">Ordonnances à dispenser</h2>

                    <a
                        href="/dispensations/registre"
                        className="rounded bg-gray-600 px-3 py-1.5 text-xs text-white hover:bg-gray-700"
                    >
                        Registre de dispensation
                    </a>
                </div>
            }
        >
            <Head title="Dispensations" />
            <div className="py-10">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">

                    {/* Bandeau : bon de liaison généré après dispensation */}
                    {bonGenere && (
                        <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm">
                            Dispensation effectuée. Bon de liaison généré :{' '}
                            <span className="font-mono font-bold text-emerald-800">{bonGenere}</span>
                            <span className="block text-gray-600">Remettez ce numéro au patient pour le passage en caisse.</span>
                        </div>
                    )}

                    {/* Barre de recherche */}
                    <div className="rounded-lg bg-white p-4 shadow-sm">
                        <input
                            className="w-full max-w-md rounded border-gray-300"
                            placeholder="Rechercher par nom du patient ou matricule..."
                            value={recherche}
                            onChange={(e) => setRecherche(e.target.value)}
                        />
                    </div>

                    {/* Liste (file d'attente) */}
                    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50 text-left text-gray-600">
                            <tr>
                                <th className="px-4 py-3">N° ordonnance</th>
                                <th className="px-4 py-3">Patient</th>
                                <th className="px-4 py-3">Matricule</th>
                                <th className="px-4 py-3">Médicaments</th>
                                <th className="px-4 py-3">Date</th>
                                <th className="px-4 py-3 text-right">Action</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                            {filtrees.length === 0 && (
                                <tr><td colSpan="6" className="px-4 py-6 text-center text-gray-400">
                                    {recherche ? 'Aucune ordonnance ne correspond.' : 'Aucune ordonnance en attente.'}
                                </td></tr>
                            )}
                            {filtrees.map((o) => (
                                <tr key={o.id}>
                                    <td className="px-4 py-3 font-mono">{o.numero}</td>
                                    <td className="px-4 py-3">{o.patient}</td>
                                    <td className="px-4 py-3 font-mono text-gray-500">{o.matricule}</td>
                                    <td className="px-4 py-3">{o.nb_medicaments} médicament(s)</td>
                                    <td className="px-4 py-3">{o.date}</td>
                                    <td className="px-4 py-3 text-right">
                                        <a href={'/dispensations/' + o.id}
                                           className="rounded bg-emerald-600 px-3 py-1 text-xs text-white">
                                            Dispenser
                                        </a>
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
