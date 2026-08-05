import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, usePage } from '@inertiajs/react';

export default function Pharmacien({ stats }) {
    const user = usePage().props.auth?.user ?? {};
    const aujourdhui = new Date().toLocaleDateString('fr-FR', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });

    const Carte = ({ titre, valeur, couleur, sousTitre }) => (
        <div className="rounded-lg bg-white p-5 shadow-sm">
            <div className="text-sm text-gray-500">{titre}</div>
            <div className={'mt-1 text-3xl font-bold ' + couleur}>{valeur}</div>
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

                    {/* Accueil */}
                    <div className="rounded-lg bg-emerald-600 p-6 text-white shadow-sm">
                        <h3 className="text-2xl font-bold"> {user.prenom} {user.nom} Pharmacien </h3>
                        <p className="mt-1 text-emerald-100 capitalize">{aujourdhui}</p>
                    </div>

                    {/* Cartes de chiffres */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <Carte titre="Ordonnances à dispenser" valeur={stats.a_dispenser} couleur="text-indigo-600" />
                        <Carte titre="Dispensations aujourd'hui" valeur={stats.dispensations_jour} couleur="text-emerald-600" />
                        <Carte titre="Médicaments en rupture" valeur={stats.rupture} couleur="text-red-600" sousTitre="Stock à zéro" />
                        <Carte titre="Stock faible" valeur={stats.stock_faible} couleur="text-amber-600" sousTitre={'Sous ' + stats.seuil + ' unités'} />
                    </div>

                    {/* Raccourcis */}
                    <div className="rounded-lg bg-white p-6 shadow-sm">
                        <h4 className="mb-3 text-lg font-semibold text-gray-700">Accès rapide</h4>
                        <div className="flex flex-wrap gap-3">
                            <a href="/dispensations"
                               className="rounded bg-emerald-600 px-5 py-3 text-white hover:bg-emerald-700">
                                → Dispenser une ordonnance
                            </a>
                            <a href="/medicaments"
                               className="rounded bg-emerald-600 px-5 py-3 text-white hover:bg-emerald-700">
                                → Gérer les médicaments / stock
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
