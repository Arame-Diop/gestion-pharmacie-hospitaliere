import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ consultations, medicaments }) {
    const { props } = usePage();
    const patientTrouve = props.flash?.patient ?? null;
    const historique = props.flash?.historique ?? null;
    const [busy, setBusy] = useState(false);
    const [recherche, setRecherche] = useState('');

    // Nom du patient sélectionné (pour l'afficher joliment)
    const [patientNom, setPatientNom] = useState('');

    const rechercheForm = useForm({ matricule: '' });
    const histoForm = useForm({ matricule: '' });

    const form = useForm({
        patient_id: '',
        motif: '',
        diagnostic: '',
        analyses: '',
        lignes: [],
    });

    const utiliserPatient = () => {
        if (patientTrouve) {
            form.setData('patient_id', patientTrouve.id);
            setPatientNom(patientTrouve.prenom + ' ' + patientTrouve.nom + ' (' + patientTrouve.matricule + ')');
        }
    };

    const changerPatient = () => {
        form.setData('patient_id', '');
        setPatientNom('');
        rechercheForm.reset();
    };

    const rechercher = () => {
        if (busy) return;
        setBusy(true);
        rechercheForm.post('/consultations/rechercher-patient', {
            preserveScroll: true,
            onFinish: () => setBusy(false),
        });
    };

    const chercherHistorique = () => {
        if (busy) return;
        setBusy(true);
        histoForm.post('/consultations/historique', {
            preserveScroll: true,
            onFinish: () => setBusy(false),
        });
    };

    const ajouterLigne = () => {
        form.setData('lignes', [
            ...form.data.lignes,
            { medicament_id: '', posologie: '', duree: '', quantite: 1 },
        ]);
    };

    const modifierLigne = (index, champ, valeur) => {
        const copie = [...form.data.lignes];
        copie[index] = { ...copie[index], [champ]: valeur };
        form.setData('lignes', copie);
    };

    const retirerLigne = (index) => {
        form.setData('lignes', form.data.lignes.filter((_, i) => i !== index));
    };

    const enregistrer = () => {
        if (busy) return;
        if (!form.data.patient_id) {
            alert('Veuillez d\'abord rechercher et sélectionner un patient.');
            return;
        }
        setBusy(true);
        form.post('/consultations', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                rechercheForm.reset();
                setPatientNom('');
            },
            onFinish: () => setBusy(false),
        });
    };

    const dispoDe = (id) => {
        const m = medicaments.find((x) => String(x.id) === String(id));
        return m ? m.stock_total : null;
    };

    const medicamentsFiltres = medicaments.filter((m) =>
        m.libelle.toLowerCase().includes(recherche.toLowerCase()) ||
        (m.code ?? '').toLowerCase().includes(recherche.toLowerCase())
    );

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Consultations & Ordonnances</h2>}
        >
            <Head title="Consultations" />
            <div className="py-10">
                <div className="mx-auto max-w-7xl space-y-8 sm:px-6 lg:px-8">

                    {/* 1. Identification du patient */}
                    <div className="rounded-lg bg-white p-6 shadow-sm">
                        <h3 className="mb-2 text-lg font-semibold"> Patient</h3>
                        <p className="mb-4 text-sm text-gray-500">


                        </p>

                        {!form.data.patient_id ? (
                            <>
                                <div className="flex flex-wrap items-end gap-3">
                                    <div>
                                        <label className="block text-sm text-gray-600">Matricule patient(e)</label>
                                        <input className="mt-1 rounded border-gray-300" placeholder="PAT-2026-..."
                                               value={rechercheForm.data.matricule}
                                               onChange={(e) => rechercheForm.setData('matricule', e.target.value)}
                                               onKeyDown={(e) => { if (e.key === 'Enter') rechercher(); }} />
                                    </div>
                                    <button type="button" onClick={rechercher} disabled={busy}
                                            className="rounded bg-indigo-600 px-4 py-2 text-white">Rechercher</button>
                                </div>
                                {rechercheForm.errors.matricule && (
                                    <p className="mt-2 text-sm text-red-600">{rechercheForm.errors.matricule}</p>
                                )}

                                {patientTrouve && (
                                    <div className="mt-3 rounded bg-emerald-50 p-3 text-sm">
                                        Patient trouvé : <strong>{patientTrouve.prenom} {patientTrouve.nom}</strong> ({patientTrouve.matricule})
                                        <button type="button" onClick={utiliserPatient}
                                                className="ml-3 rounded bg-emerald-600 px-2 py-1 text-xs text-white">
                                            Sélectionner ce patient
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="flex items-center justify-between rounded bg-emerald-50 p-3 text-sm">
                                <span className="text-emerald-700">✓ Patient sélectionné : <strong>{patientNom}</strong></span>
                                <button type="button" onClick={changerPatient}
                                        className="rounded bg-gray-200 px-3 py-1 text-xs text-gray-700 hover:bg-gray-300">
                                    Changer de patient
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Recherche de disponibilité d'un médicament */}
                    <div className="rounded-lg bg-white p-6 shadow-sm">
                        <h3 className="mb-4 text-lg font-semibold">Vérifier la disponibilité d'un médicament</h3>
                        <input
                            className="w-full max-w-md rounded border-gray-300"
                            placeholder="Rechercher un médicament (nom ou code)..."
                            value={recherche}
                            onChange={(e) => setRecherche(e.target.value)}
                        />
                        {recherche && (
                            <div className="mt-4 overflow-hidden rounded border">
                                <table className="min-w-full divide-y divide-gray-200 text-sm">
                                    <thead className="bg-gray-50 text-left text-gray-600">
                                    <tr>
                                        <th className="px-4 py-2">Code</th>
                                        <th className="px-4 py-2">Libellé</th>
                                        <th className="px-4 py-2">Forme</th>
                                        <th className="px-4 py-2">Disponibilité</th>
                                    </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                    {medicamentsFiltres.length === 0 && (
                                        <tr><td colSpan="4" className="px-4 py-3 text-center text-gray-400">Aucun médicament trouvé</td></tr>
                                    )}
                                    {medicamentsFiltres.map((m) => (
                                        <tr key={m.id}>
                                            <td className="px-4 py-2 font-mono">{m.code}</td>
                                            <td className="px-4 py-2">{m.libelle}</td>
                                            <td className="px-4 py-2">{m.forme}</td>
                                            <td className="px-4 py-2">
                                                {m.stock_total > 0 ? (
                                                    <span className="font-semibold text-emerald-600">
                                                        Disponible ({m.stock_total})
                                                    </span>
                                                ) : (
                                                    <span className="font-semibold text-red-600">En rupture</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* 2. Consultation */}
                    <div className="rounded-lg bg-white p-6 shadow-sm">
                        <h3 className="mb-4 text-lg font-semibold"> Consultation</h3>
                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <label className="block text-sm text-gray-600">Motif / Symptômes</label>
                                <input className="mt-1 w-full rounded border-gray-300" value={form.data.motif}
                                       onChange={(e) => form.setData('motif', e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-600">Diagnostic</label>
                                <textarea className="mt-1 w-full rounded border-gray-300" rows="3" value={form.data.diagnostic}
                                          onChange={(e) => form.setData('diagnostic', e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-600">Analyses demandées</label>
                                <textarea className="mt-1 w-full rounded border-gray-300" rows="2"
                                          placeholder="Ex. : NFS, glycémie à jeun, ECG..."
                                          value={form.data.analyses}
                                          onChange={(e) => form.setData('analyses', e.target.value)} />
                            </div>
                        </div>
                    </div>

                    {/* 3. Ordonnance */}
                    <div className="rounded-lg bg-white p-6 shadow-sm">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-lg font-semibold"> Ordonnance</h3>
                            <button type="button" onClick={ajouterLigne}
                                    className="rounded bg-indigo-600 px-3 py-1 text-sm text-white"> Ajouter un médicament</button>
                        </div>

                        {form.errors.lignes && <p className="mb-2 text-sm text-red-600">{form.errors.lignes}</p>}

                        {form.data.lignes.length === 0 && (
                            <p className="text-sm text-gray-400"></p>
                        )}

                        <div className="space-y-3">
                            {form.data.lignes.map((ligne, i) => {
                                const dispo = dispoDe(ligne.medicament_id);
                                return (
                                    <div key={i} className="grid grid-cols-1 items-end gap-3 rounded border p-3 sm:grid-cols-12">
                                        <div className="sm:col-span-4">
                                            <label className="block text-xs text-gray-600">Médicament</label>
                                            <select className="mt-1 w-full rounded border-gray-300"
                                                    value={ligne.medicament_id}
                                                    onChange={(e) => modifierLigne(i, 'medicament_id', e.target.value)}>
                                                <option value="">— choisir —</option>
                                                {medicaments.map((m) => (
                                                    <option key={m.id} value={m.id}>
                                                        {m.libelle} (stock : {m.stock_total})
                                                    </option>
                                                ))}
                                            </select>
                                            {dispo !== null && dispo <= 0 && (
                                                <p className="text-xs text-red-600">⚠ En rupture de stock</p>
                                            )}
                                        </div>
                                        <div className="sm:col-span-4">
                                            <label className="block text-xs text-gray-600">Posologie</label>
                                            <input className="mt-1 w-full rounded border-gray-300" placeholder="1 cp matin et soir"
                                                   value={ligne.posologie}
                                                   onChange={(e) => modifierLigne(i, 'posologie', e.target.value)} />
                                        </div>
                                        <div className="sm:col-span-1">
                                            <label className="block text-xs text-gray-600">Durée (j)</label>
                                            <input type="number" min="1" className="mt-1 w-full rounded border-gray-300"
                                                   value={ligne.duree}
                                                   onChange={(e) => modifierLigne(i, 'duree', e.target.value)} />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="block text-xs text-gray-600">Quantité</label>
                                            <input type="number" min="1" className="mt-1 w-full rounded border-gray-300"
                                                   value={ligne.quantite}
                                                   onChange={(e) => modifierLigne(i, 'quantite', e.target.value)} />
                                        </div>
                                        <div className="sm:col-span-1">
                                            <button type="button" onClick={() => retirerLigne(i)}
                                                    className="rounded bg-red-600 px-2 py-2 text-xs text-white">✕</button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-6">
                            <button type="button" onClick={enregistrer} disabled={busy}
                                    className="rounded bg-emerald-600 px-6 py-2 text-white hover:bg-emerald-700 disabled:opacity-50">
                                Enregistrer la consultation et l'ordonnance
                            </button>
                            {!form.data.patient_id && (
                                <p className="mt-2 text-sm text-amber-600">Veuillez  Sélectionnez un patient pour pouvoir l'enregistrer.</p>
                            )}
                        </div>
                    </div>

                    {/* Historique médical d'un patient */}
                    <div className="rounded-lg bg-white p-6 shadow-sm">
                        <h3 className="mb-4 text-lg font-semibold">Historique d'un patient</h3>
                        <div className="flex flex-wrap items-end gap-3">
                            <div>
                                <label className="block text-sm text-gray-600">Matricule patient</label>
                                <input className="mt-1 rounded border-gray-300" placeholder="PAT-2026-..."
                                       value={histoForm.data.matricule}
                                       onChange={(e) => histoForm.setData('matricule', e.target.value)} />
                            </div>
                            <button type="button" onClick={chercherHistorique} disabled={busy}
                                    className="rounded bg-indigo-600 px-4 py-2 text-white">Voir l'historique</button>
                        </div>
                        {histoForm.errors.historique && (
                            <p className="mt-2 text-sm text-red-600">{histoForm.errors.historique}</p>
                        )}

                        {historique && (
                            <div className="mt-4">
                                <p className="mb-3 text-sm">
                                    Patient : <strong>{historique.patient}</strong> ({historique.matricule}) —{' '}
                                    {historique.consultations.length} consultation(s)
                                </p>
                                <div className="space-y-3">
                                    {historique.consultations.length === 0 && (
                                        <p className="text-sm text-gray-400">Aucune consultation enregistrée</p>
                                    )}
                                    {historique.consultations.map((c) => (
                                        <div key={c.id} className="rounded border p-3 text-sm">
                                            <div className="flex items-center justify-between">
                                                <span className="font-semibold">{c.medecin}{c.specialite ? ' — ' + c.specialite : ''}</span>
                                                <div className="flex items-center gap-3">
                                                    {c.etat_retrait === 'retiree' && (
                                                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                                                             Médicaments retirés
                                                        </span>
                                                    )}
                                                    {c.etat_retrait === 'non_retiree' && (
                                                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                                                             Médicaments non retirés
                                                        </span>
                                                    )}
                                                    <span className="text-gray-500">{c.date}</span>
                                                </div>
                                            </div>
                                            {c.motif && <p className="mt-1"><span className="text-gray-500">Motif :</span> {c.motif}</p>}
                                            {c.diagnostic && <p><span className="text-gray-500">Diagnostic :</span> {c.diagnostic}</p>}
                                            {c.analyses && <p><span className="text-gray-500">Analyses demandées :</span> {c.analyses}</p>}
                                            {c.medicaments.length > 0 && (
                                                <div className="mt-1">
                                                    <span className="text-gray-500">Ordonnance :</span>
                                                    <ul className="ml-5 list-disc">
                                                        {c.medicaments.map((m, idx) => (
                                                            <li key={idx}>{m.libelle} — {m.posologie} (x{m.quantite})</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Liste des dernières consultations */}
                    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                        <h3 className="border-b px-4 py-3 text-lg font-semibold">Mes dernières consultations</h3>
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50 text-left text-gray-600">
                            <tr>
                                <th className="px-4 py-3">Patient</th>
                                <th className="px-4 py-3">Motif</th>
                                <th className="px-4 py-3">Médicaments</th>
                                <th className="px-4 py-3">Date</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                            {consultations.length === 0 && (
                                <tr><td colSpan="5" className="px-4 py-6 text-center text-gray-400">Aucune consultation.</td></tr>
                            )}
                            {consultations.map((c) => (
                                <tr key={c.id}>
                                    <td className="px-4 py-3">{c.patient} <span className="text-gray-400">({c.matricule})</span></td>
                                    <td className="px-4 py-3">{c.motif}</td>
                                    <td className="px-4 py-3">{c.nb_medicaments} médicament(s)</td>
                                    <td className="px-4 py-3">{c.date}</td>
                                    <td className="px-4 py-3 text-right">
                                        <a href={'/consultations/' + c.id + '/ordonnance'}
                                           className="rounded bg-indigo-600 px-3 py-1 text-xs text-white">
                                            Voir l'ordonnance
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
