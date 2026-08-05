import { Head, Link } from '@inertiajs/react';
import LogoHopital from '@/Components/LogoHopital';

export default function Show({ ordonnance }) {
    const imprimer = () => window.print();

    return (
        <div className="min-h-screen bg-gray-100 py-8">
            <Head title={'Ordonnance ' + (ordonnance.numero ?? '')} />

            <div className="mx-auto mb-4 flex max-w-3xl items-center justify-between px-4 no-print">
                <Link href="/consultations" className="text-sm text-indigo-600 hover:underline">
                    ← Retour aux consultations
                </Link>
                <button onClick={imprimer}
                        className="rounded bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700">
                    Imprimer / Télécharger PDF
                </button>
            </div>

            <div id="ordonnance" className="mx-auto max-w-3xl bg-white p-10 shadow-sm">

                {/* En-tête avec logo */}
                <div className="border-b-2 border-gray-800 pb-4">
                    <LogoHopital />
                    <p className="mt-2 text-center text-xs text-gray-500">Service de consultation médicale</p>
                </div>

                {/* Médecin + numéro/date */}
                <div className="mt-6 flex justify-between text-sm">
                    <div>
                        <p className="font-semibold text-gray-900">Dr {ordonnance.medecin}</p>
                        {ordonnance.specialite && (
                            <p className="text-gray-600">{ordonnance.specialite}</p>
                        )}
                    </div>
                    <div className="text-right">
                        <p className="text-gray-600">N° <span className="font-mono">{ordonnance.numero}</span></p>
                        <p className="text-gray-600">Date : {ordonnance.date}</p>
                    </div>
                </div>

                {/* Patient */}
                <div className="mt-6 rounded bg-gray-50 p-4 text-sm">
                    <p><span className="text-gray-500">Patient :</span> <span className="font-semibold">{ordonnance.patient}</span></p>
                    <p><span className="text-gray-500">Matricule :</span> <span className="font-mono">{ordonnance.matricule}</span></p>
                </div>

                {/* Titre */}
                <h2 className="mt-8 text-center text-lg font-bold uppercase tracking-widest text-gray-800">
                    Ordonnance
                </h2>

                {/* Liste des médicaments prescrits */}
                <div className="mt-6 space-y-4">
                    {ordonnance.lignes.length === 0 && (
                        <p className="text-center text-gray-400">Aucun médicament prescrit.</p>
                    )}
                    {ordonnance.lignes.map((l, i) => (
                        <div key={i} className="border-b border-dashed border-gray-300 pb-3">
                            <p className="font-semibold text-gray-900">
                                {i + 1}. {l.medicament}
                                {l.forme && <span className="font-normal text-gray-600"> — {l.forme}</span>}
                            </p>
                            <div className="ml-5 text-sm text-gray-700">
                                {l.posologie && <p>Posologie : {l.posologie}</p>}
                                <p>
                                    {l.duree && <>Durée : {l.duree} jour(s) — </>}
                                    Quantité : {l.quantite}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Signature */}
                <div className="mt-16 flex justify-end">
                    <div className="text-center">
                        <div className="mb-1 h-16 w-48 border-b border-gray-400"></div>
                        <p className="text-sm text-gray-600">Signature et cachet</p>
                        <p className="text-sm font-semibold text-gray-900">Dr {ordonnance.medecin}</p>
                    </div>
                </div>

                {/* Pied de page */}
                <div className="mt-10 border-t pt-3 text-center text-xs text-gray-400">
                    Hôpital Philippe Maguilène Senghor — Dakar, Sénégal
                </div>
            </div>

            <style>{`
                @media print {
                    body * { visibility: hidden; }
                    #ordonnance, #ordonnance * { visibility: visible; }
                    #ordonnance {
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
