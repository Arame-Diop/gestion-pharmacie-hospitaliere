import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function Registre({ lignes }) {
    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Registre de dispensation
                </h2>
            }
        >
            <Head title="Registre de dispensation" />

            <div className="py-8">
                <div className="mx-auto max-w-5xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            {lignes.length === 0 ? (
                                <p className="text-gray-500">
                                    Aucun médicament dispensé pour le moment.
                                </p>
                            ) : (
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead>
                                    <tr>
                                        <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">
                                            Date
                                        </th>
                                        <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">
                                            Médicament
                                        </th>
                                        <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">
                                            Quantité
                                        </th>
                                        <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">
                                            Patient
                                        </th>
                                    </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                    {lignes.map((ligne) => (
                                        <tr key={ligne.id}>
                                            <td className="px-4 py-2 text-sm text-gray-600">
                                                {ligne.date}
                                            </td>
                                            <td className="px-4 py-2 text-sm text-gray-900">
                                                {ligne.medicament}
                                            </td>
                                            <td className="px-4 py-2 text-sm text-gray-600">
                                                {ligne.quantite}
                                            </td>
                                            <td className="px-4 py-2 text-sm text-gray-600">
                                                {ligne.patient}
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
