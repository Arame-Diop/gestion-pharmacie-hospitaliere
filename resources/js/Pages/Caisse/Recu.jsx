import { Head, Link } from '@inertiajs/react';
import LogoHopital from '@/Components/LogoHopital';

export default function Recu({ recu }) {
    const imprimer = () => window.print();
    const fcfa = (n) => Number(n).toLocaleString('fr-FR') + ' FCFA';

    return (
        <div className="min-h-screen bg-gray-100 py-8">
            <Head title={'Reçu ' + (recu.numero ?? '')} />

            <div className="mx-auto mb-4 flex max-w-2xl items-center justify-between px-4 no-print">
                <Link href="/caisse" className="text-sm text-indigo-600 hover:underline">
                    ← Retour à la caisse
                </Link>
                <button onClick={imprimer}
                        className="rounded bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700">
                    Imprimer / Télécharger PDF
                </button>
            </div>

            <div id="recu" className="mx-auto max-w-2xl bg-white p-10 shadow-sm">

                {/* En-tête avec logo */}
                <div className="border-b-2 border-gray-800 pb-4">
                    <LogoHopital />
                    <p className="mt-2 text-center text-xs text-gray-500">Pharmacie hospitalière — Caisse</p>
                </div>

                <h2 className="mt-6 text-center text-lg font-bold uppercase tracking-widest text-gray-800">
                    Reçu de paiement
                </h2>

                <div className="mt-4 flex justify-between text-sm">
                    <p className="text-gray-600">N° <span className="font-mono font-semibold">{recu.numero}</span></p>
                    <p className="text-gray-600">Date : {recu.date}</p>
                </div>

                <div className="mt-2 text-sm text-gray-600">
                    Bon de liaison : <span className="font-mono">{recu.numero_bon}</span>
                </div>

                <div className="mt-6 divide-y divide-gray-200 rounded border">
                    <div className="flex justify-between px-4 py-3 text-sm">
                        <span className="text-gray-600">Montant total</span>
                        <span className="font-semibold">{fcfa(recu.montant_total)}</span>
                    </div>
                    <div className="flex justify-between px-4 py-3 text-sm">
                        <span className="text-gray-600">
                            Prise en charge mutuelle{recu.mutuelle ? ' (' + recu.mutuelle + ')' : ''}
                        </span>
                        <span className="font-semibold text-emerald-600">− {fcfa(recu.part_assuree)}</span>
                    </div>
                    <div className="flex justify-between bg-gray-50 px-4 py-3">
                        <span className="font-semibold text-gray-800">Reste à charge payé</span>
                        <span className="text-lg font-bold text-gray-900">{fcfa(recu.reste_a_charge)}</span>
                    </div>
                </div>

                <div className="mt-4 text-sm text-gray-600">
                    Mode de paiement : <span className="font-semibold">{recu.mode}</span>
                </div>

                <div className="mt-8 text-sm text-gray-600">
                    Encaissé par : <span className="font-semibold">{recu.caissier}</span>
                </div>

                <div className="mt-10 border-t pt-3 text-center text-xs text-gray-400">
                    Merci de votre confiance — Hôpital Philippe Maguilène Senghor
                </div>
            </div>

            <style>{`
                @media print {
                    body * { visibility: hidden; }
                    #recu, #recu * { visibility: visible; }
                    #recu {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                        box-shadow: none;
                        margin: 0;
                    }
                    .no-print { display: none !important; }
                }
            `}</style>
        </div>
    );
}
