import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, usePage } from '@inertiajs/react';

export default function Caissier({ stats }) {
    const user = usePage().props.auth?.user ?? {};
    const aujourdhui = new Date().toLocaleDateString('fr-FR', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
    const fcfa = (n) => Number(n).toLocaleString('fr-FR') + ' FCFA';

    const Carte = ({ titre, valeur, couleur }) => (
        <div className="rounded-lg bg-white p-5 shadow-sm">
            <div className="text-sm text-gray-500">{titre}</div>
            <div className={'mt-1 text-3xl font-bold ' + couleur}>{valeur}</div>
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
                        <h3 className="text-2xl font-bold"> Caissier(e) {user.prenom} {user.nom} </h3>
                        <p className="mt-1 text-emerald-100 capitalize">{aujourdhui}</p>
                    </div>

                    {/* Cartes de chiffres */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <Carte titre="Paiements aujourd'hui" valeur={stats.paiements_jour} couleur="text-indigo-600" />
                        <Carte titre="Encaissé aujourd'hui" valeur={fcfa(stats.encaisse_jour)} couleur="text-emerald-600" />
                        <Carte titre="Encaissé au total" valeur={fcfa(stats.encaisse_total)} couleur="text-gray-900" />
                    </div>

                    {/* Raccourci */}
                    <div className="rounded-lg bg-white p-6 shadow-sm">
                        <h4 className="mb-3 text-lg font-semibold text-gray-700">Accès rapide</h4>
                        <a href="/caisse"
                           className="inline-block rounded bg-emerald-600 px-5 py-3 text-white hover:bg-emerald-700">
                            → Encaisser un paiement
                        </a>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
