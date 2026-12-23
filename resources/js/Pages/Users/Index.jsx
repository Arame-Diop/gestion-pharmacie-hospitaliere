import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

// Libellés lisibles pour chaque rôle
const ROLE_LABELS = {
    medecin: 'Médecin',
    pharmacien: 'Pharmacien',
    caissier: 'Caissier',
    administrateur: 'Administrateur',
};

export default function Index({ users, roles }) {
    const { props } = usePage();
    const erreurCompte = props.errors?.user ?? null;
    const succes = props.flash?.success ?? null;

    const [editId, setEditId] = useState(null);
    const [busy, setBusy] = useState(false);

    const form = useForm({
        nom: '',
        prenom: '',
        email: '',
        role: 'pharmacien',
        password: '',
        password_confirmation: '',
        specialite: '',
        numero_ordre: '',
        matricule: '',
    });

    const resetForm = () => {
        form.reset();
        form.clearErrors();
        setEditId(null);
    };

    const submit = () => {
        if (busy || form.processing) return;
        const id = editId;
        setBusy(true);
        if (id) {
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post('/users/' + id, {
                preserveScroll: true,
                onSuccess: resetForm,
                onFinish: () => setBusy(false),
            });
        } else {
            form.transform((data) => ({ ...data }));
            form.post('/users', {
                preserveScroll: true,
                onSuccess: resetForm,
                onFinish: () => setBusy(false),
            });
        }
    };

    const startEdit = (u) => {
        setEditId(u.id);
        form.setData({
            nom: u.nom ?? '',
            prenom: u.prenom ?? '',
            email: u.email ?? '',
            role: u.role ?? 'pharmacien',
            password: '',
            password_confirmation: '',
            specialite: u.specialite ?? '',
            numero_ordre: u.numero_ordre ?? '',
            matricule: u.matricule ?? '',
        });
    };

    // Désactive ou réactive le compte (aucune suppression)
    const basculer = (u) => {
        if (busy || !u || !u.id) return;
        const question = u.actif
            ? 'Désactiver le compte de « ' + u.prenom + ' ' + u.nom + ' » ? Cette personne ne pourra plus se connecter.'
            : 'Réactiver le compte de « ' + u.prenom + ' ' + u.nom + ' » ?';
        if (!confirm(question)) return;
        setBusy(true);
        router.patch('/users/' + u.id + '/actif', {}, {
            preserveScroll: true,
            onFinish: () => setBusy(false),
        });
    };

    const role = form.data.role;

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Gestion des utilisateurs</h2>}
        >
            <Head title="Utilisateurs" />
            <div className="py-10">
                <div className="mx-auto max-w-7xl space-y-8 sm:px-6 lg:px-8">

                    {succes && (
                        <div className="rounded bg-emerald-50 p-3 text-sm text-emerald-700">{succes}</div>
                    )}
                    {erreurCompte && (
                        <div className="rounded bg-red-50 p-3 text-sm text-red-700">{erreurCompte}</div>
                    )}

                    {/* Formulaire création / modification */}
                    <div className="rounded-lg bg-white p-6 shadow-sm">
                        <h3 className="mb-4 text-lg font-semibold">
                            {editId ? 'Modifier l\'utilisateur' : 'Créer un utilisateur'}
                        </h3>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div>
                                <label className="block text-sm text-gray-600">Prénom</label>
                                <input className="mt-1 w-full rounded border-gray-300" value={form.data.prenom}
                                       onChange={(e) => form.setData('prenom', e.target.value)} />
                                {form.errors.prenom && <p className="text-sm text-red-600">{form.errors.prenom}</p>}
                            </div>
                            <div>
                                <label className="block text-sm text-gray-600">Nom</label>
                                <input className="mt-1 w-full rounded border-gray-300" value={form.data.nom}
                                       onChange={(e) => form.setData('nom', e.target.value)} />
                                {form.errors.nom && <p className="text-sm text-red-600">{form.errors.nom}</p>}
                            </div>
                            <div>
                                <label className="block text-sm text-gray-600">Email</label>
                                <input type="email" className="mt-1 w-full rounded border-gray-300" value={form.data.email}
                                       onChange={(e) => form.setData('email', e.target.value)} />
                                {form.errors.email && <p className="text-sm text-red-600">{form.errors.email}</p>}
                            </div>

                            <div>
                                <label className="block text-sm text-gray-600">Rôle</label>
                                <select className="mt-1 w-full rounded border-gray-300" value={form.data.role}
                                        onChange={(e) => form.setData('role', e.target.value)}>
                                    {roles.map((r) => (
                                        <option key={r} value={r}>{ROLE_LABELS[r] ?? r}</option>
                                    ))}
                                </select>
                                {form.errors.role && <p className="text-sm text-red-600">{form.errors.role}</p>}
                            </div>

                            {/* Champs conditionnels selon le rôle */}
                            {role === 'pharmacien' && (
                                <div>
                                    <label className="block text-sm text-gray-600">Login</label>
                                    <input className="mt-1 w-full rounded border-gray-300" value={form.data.numero_ordre}
                                           onChange={(e) => form.setData('numero_ordre', e.target.value)} />
                                </div>
                            )}
                            {role === 'caissier' && (
                                <div>
                                    <label className="block text-sm text-gray-600">Matricule</label>
                                    <input className="mt-1 w-full rounded border-gray-300" value={form.data.matricule}
                                           onChange={(e) => form.setData('matricule', e.target.value)} />
                                </div>
                            )}

                            <div>
                                <label className="block text-sm text-gray-600">
                                    Mot de passe {editId && <span className="text-gray-400">(nouveau mdp)</span>}
                                </label>
                                <input type="password" className="mt-1 w-full rounded border-gray-300" value={form.data.password}
                                       onChange={(e) => form.setData('password', e.target.value)} />
                                <p className="mt-1 text-xs text-gray-500">
                                    10 caractères minimum, avec majuscule, minuscule, chiffre et symbole.
                                </p>
                                {form.errors.password && <p className="text-sm text-red-600">{form.errors.password}</p>}
                            </div>
                            <div>
                                <label className="block text-sm text-gray-600">Confirmer le mot de passe</label>
                                <input type="password" className="mt-1 w-full rounded border-gray-300" value={form.data.password_confirmation}
                                       onChange={(e) => form.setData('password_confirmation', e.target.value)} />
                            </div>
                        </div>

                        <div className="mt-4 flex gap-2">
                            <button type="button" onClick={submit} disabled={busy || form.processing}
                                    className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700">
                                {editId ? 'Enregistrer' : 'Créer'}
                            </button>
                            {editId && (
                                <button type="button" onClick={resetForm}
                                        className="rounded bg-gray-200 px-4 py-2 text-gray-700">Annuler</button>
                            )}
                        </div>
                    </div>

                    {/* Tableau des utilisateurs */}
                    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50 text-left text-gray-600">
                            <tr>
                                <th className="px-4 py-3">Nom complet</th>
                                <th className="px-4 py-3">Email</th>
                                <th className="px-4 py-3">Rôle</th>
                                <th className="px-4 py-3">Statut</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                            {users.length === 0 && (
                                <tr><td colSpan="5" className="px-4 py-6 text-center text-gray-400">Aucun utilisateur.</td></tr>
                            )}
                            {users.map((u) => (
                                <tr key={u.id} className={u.actif ? '' : 'bg-gray-50 text-gray-400'}>
                                    <td className="px-4 py-3">
                                        {u.prenom} {u.nom}
                                        {u.est_moi && <span className="ml-2 text-xs text-indigo-600">(vous)</span>}
                                    </td>
                                    <td className="px-4 py-3">{u.email}</td>
                                    <td className="px-4 py-3">{ROLE_LABELS[u.role] ?? u.role}</td>
                                    <td className="px-4 py-3">
                                        {u.actif ? (
                                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">Actif</span>
                                        ) : (
                                            <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600">Désactivé</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => startEdit(u)} className="rounded bg-amber-500 px-2 py-1 text-xs text-white">Modifier</button>
                                            {!u.est_moi && (
                                                u.actif ? (
                                                    <button onClick={() => basculer(u)} className="rounded bg-red-600 px-2 py-1 text-xs text-white">Désactiver</button>
                                                ) : (
                                                    <button onClick={() => basculer(u)} className="rounded bg-indigo-600 px-2 py-1 text-xs text-white">Réactiver</button>
                                                )
                                            )}
                                        </div>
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
