import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApiData } from '../hooks/useApiData';
import Layout from '../components/Layout';
import api from '../services/api';
import { FileText, Plus, CheckCircle, XCircle, AlertTriangle, Search, Eye, Loader2 } from 'lucide-react';
import { notify } from '../components/Toast';

function StatusBadge({ status }) {
  const cfg = {
    en_attente: { cls: 'bg-amber-100 text-amber-700', label: 'En attente' },
    valide:     { cls: 'bg-emerald-100 text-emerald-700', label: 'Validé' },
    rejete:     { cls: 'bg-red-100 text-red-700', label: 'Rejeté' },
  };
  const c = cfg[status] || cfg.en_attente;
  return <span className={`px-2.5 py-1 rounded-md text-xs font-semibold ${c.cls}`}>{c.label}</span>;
}

function PlagiatBadge({ test }) {
  if (!test) return <span className="text-slate-400 text-sm">—</span>;
  if (test.statut !== 'termine') return (
    <span className="flex items-center gap-1.5 text-xs text-slate-400">
      <Loader2 size={12} className="animate-spin" /> Analyse...
    </span>
  );
  const s = test.score_similarite;
  const cls = s > 50 ? 'bg-red-100 text-red-700' : s > 25 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700';
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold ${cls}`}>
      {s > 50 ? <AlertTriangle size={11} /> : <CheckCircle size={11} />} {s}%
    </span>
  );
}

const TABS = [
  { key: 'tous', label: 'Tous' },
  { key: 'en_attente', label: 'En attente' },
  { key: 'valide', label: 'Validés' },
  { key: 'rejete', label: 'Rejetés' },
];

export default function ListeRapports() {
  const { user } = useAuth();
  const { data: rapports, loading, refetch } = useApiData('/rapports');
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('tous');
  const canValidate = ['da', 'coordonnateur'].includes(user?.role);

  const changerStatut = async (id, statut) => {
    try {
      await api.put(`/rapports/${id}/statut`, { statut });
      notify[statut === 'valide' ? 'success' : 'error'](statut === 'valide' ? 'Rapport validé' : 'Rapport rejeté');
      refetch();
    } catch { notify.error('Une erreur est survenue'); }
  };

  const counts = { tous: rapports.length };
  rapports.forEach(r => { counts[r.statut] = (counts[r.statut] || 0) + 1; });

  const filtered = rapports.filter(r =>
    (tab === 'tous' || r.statut === tab) &&
    r.titre.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">Gestion</p>
          <h1 className="text-xl font-bold text-slate-900">Rapports</h1>
          <p className="text-slate-500 text-sm mt-0.5">{rapports.length} rapport{rapports.length !== 1 ? 's' : ''}</p>
        </div>
        {user?.role === 'etudiant' && (
          <Link to="/rapports/nouveau" className="btn-primary py-2 px-4">
            <Plus size={15} /> Nouveau rapport
          </Link>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input type="text" placeholder="Rechercher..." value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-9" />
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                tab === t.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}>
              {t.label} <span className={`ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                tab === t.key ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-200 text-slate-500'
              }`}>{counts[t.key] || 0}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-slate-400">
            <Loader2 size={18} className="animate-spin" /> Chargement...
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-2">
            <FileText size={32} className="text-slate-300 mb-1" />
            <p className="font-medium text-slate-500">Aucun rapport trouvé</p>
            <p className="text-sm text-slate-400">Modifiez vos filtres ou soumettez un rapport</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3">Titre</th>
                {canValidate && <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3">Étudiant</th>}
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3">Date</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3">Plagiat</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3">Statut</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(r => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3.5">
                    <p className="text-sm font-medium text-slate-800 max-w-xs truncate">{r.titre}</p>
                    {r.note_finale && <span className="text-xs font-semibold text-indigo-600">Note : {r.note_finale.note}/20</span>}
                  </td>
                  {canValidate && (
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-emerald-100 flex items-center justify-center text-xs font-bold text-emerald-700 shrink-0">
                          {r.etudiant?.user?.prenom?.[0]}{r.etudiant?.user?.nom?.[0]}
                        </div>
                        <span className="text-sm text-slate-700">{r.etudiant?.user?.prenom} {r.etudiant?.user?.nom}</span>
                      </div>
                    </td>
                  )}
                  <td className="px-5 py-3.5 text-sm text-slate-500">{new Date(r.date_soumission).toLocaleDateString('fr-FR')}</td>
                  <td className="px-5 py-3.5"><PlagiatBadge test={r.test_plagiat} /></td>
                  <td className="px-5 py-3.5"><StatusBadge status={r.statut} /></td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <Link to={`/rapports/${r.id}`}
                        className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-semibold transition-colors">
                        <Eye size={12} /> Voir
                      </Link>
                      {canValidate && r.statut === 'en_attente' && <>
                        <button onClick={() => changerStatut(r.id, 'valide')}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-semibold transition-colors">
                          <CheckCircle size={12} /> Valider
                        </button>
                        <button onClick={() => changerStatut(r.id, 'rejete')}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-red-50 text-red-700 rounded-md text-xs font-semibold border border-red-200 transition-colors">
                          <XCircle size={12} /> Rejeter
                        </button>
                      </>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
}
