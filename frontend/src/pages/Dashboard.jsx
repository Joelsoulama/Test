import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import api from '../services/api';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import {
  BookOpen, FileText, Calendar, Plus,
  Clock, TrendingUp, ArrowRight,
} from 'lucide-react';

function StatCard({ label, value, sub, icon: Icon, iconBg, iconColor }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconBg}`}>
          <Icon size={18} className={iconColor} />
        </div>
      </div>
      <p className="text-2xl font-bold text-slate-900">{value ?? '—'}</p>
      <p className="text-sm font-medium text-slate-600 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  );
}

function ActionCard({ to, icon: Icon, label, desc, color }) {
  return (
    <Link to={to}
      className="flex items-center gap-4 p-4 bg-white border border-slate-200 rounded-xl hover:border-indigo-300 hover:shadow-sm transition-all group">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
        <Icon size={18} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
      </div>
      <ArrowRight size={14} className="text-slate-300 group-hover:text-indigo-500 transition-colors shrink-0" />
    </Link>
  );
}

function StatusPill({ status }) {
  const map = {
    en_attente: 'bg-amber-100 text-amber-700',
    valide:     'bg-emerald-100 text-emerald-700',
    rejete:     'bg-red-100 text-red-700',
  };
  const labels = { en_attente: 'En attente', valide: 'Validé', rejete: 'Rejeté' };
  return (
    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${map[status] || map.en_attente}`}>
      {labels[status] || status}
    </span>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [themes,   setThemes]   = useState([]);
  const [rapports, setRapports] = useState([]);

  useEffect(() => {
    api.get('/themes').then(r  => setThemes(r.data.data   || r.data)).catch(() => {});
    api.get('/rapports').then(r => setRapports(r.data.data || r.data)).catch(() => {});
  }, []);

  const tValide  = themes.filter(t => t.statut === 'valide').length;
  const tAttente = themes.filter(t => t.statut === 'en_attente').length;
  const tRejete  = themes.filter(t => t.statut === 'rejete').length;
  const rValide  = rapports.filter(r => r.statut === 'valide').length;
  const taux     = themes.length ? Math.round((tValide / themes.length) * 100) : 0;

  const pieData = [
    { name: 'Validés',    value: tValide,  color: '#10b981' },
    { name: 'En attente', value: tAttente, color: '#f59e0b' },
    { name: 'Rejetés',    value: tRejete,  color: '#ef4444' },
  ].filter(d => d.value > 0);

  return (
    <Layout>
      {/* En-tête */}
      <div className="flex items-center justify-between mb-7">
        <div>
          <p className="text-xs font-semibold text-indigo-600 uppercase tracking-widest mb-1">Tableau de bord</p>
          <h1 className="text-xl font-bold text-slate-900">Bonjour, {user?.prenom} {user?.nom}</h1>
          <p className="text-slate-500 text-sm mt-0.5">Aperçu de votre activité</p>
        </div>
        {user?.role === 'etudiant' && (
          <div className="flex gap-2">
            <Link to="/themes/nouveau"
              className="btn-primary py-2 px-4 text-sm">
              <Plus size={15} /> Thème
            </Link>
            <Link to="/rapports/nouveau"
              className="btn-ghost py-2 px-4 text-sm">
              <Plus size={15} /> Rapport
            </Link>
          </div>
        )}
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
        <StatCard label="Thèmes"          value={themes.length}   sub={`${tValide} validés`}  icon={BookOpen}   iconBg="bg-indigo-50"  iconColor="text-indigo-600" />
        <StatCard label="Rapports"        value={rapports.length} sub={`${rValide} validés`}  icon={FileText}   iconBg="bg-emerald-50" iconColor="text-emerald-600" />
        <StatCard label="En attente"      value={tAttente}        sub="Thèmes à traiter"       icon={Clock}      iconBg="bg-amber-50"   iconColor="text-amber-600" />
        <StatCard label="Taux validation" value={`${taux}%`}      sub="Thèmes validés"         icon={TrendingUp} iconBg="bg-violet-50"  iconColor="text-violet-600" />
      </div>

      {/* Grille principale */}
      <div className="grid xl:grid-cols-3 gap-5">

        {/* Actions rapides */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Actions rapides</p>
          <div className="space-y-2">
            {user?.role === 'etudiant' && <>
              <ActionCard to="/themes/nouveau"   icon={Plus}     label="Soumettre un thème"  desc="Proposer un nouveau sujet"  color="bg-indigo-100 text-indigo-600" />
              <ActionCard to="/rapports/nouveau" icon={Plus}     label="Soumettre un rapport" desc="Déposer votre rapport final" color="bg-emerald-100 text-emerald-600" />
              <ActionCard to="/mes-themes"       icon={BookOpen} label="Mes thèmes"           desc="Consulter vos soumissions"  color="bg-violet-100 text-violet-600" />
            </>}
            {user?.role === 'da' && <>
              <ActionCard to="/themes"         icon={BookOpen}  label="Gérer les thèmes"   desc="Valider ou rejeter"          color="bg-indigo-100 text-indigo-600" />
              <ActionCard to="/rapports"       icon={FileText}  label="Gérer les rapports"  desc="Consulter les dépôts"        color="bg-emerald-100 text-emerald-600" />
              <ActionCard to="/sessions-depot" icon={Calendar}  label="Sessions de dépôt"  desc="Ouvrir / fermer une session" color="bg-violet-100 text-violet-600" />
            </>}
            {user?.role === 'coordonnateur' && <>
              <ActionCard to="/themes"   icon={BookOpen} label="Valider les thèmes"   desc="Thèmes en attente"   color="bg-indigo-100 text-indigo-600" />
              <ActionCard to="/rapports" icon={FileText}  label="Valider les rapports" desc="Rapports en attente" color="bg-emerald-100 text-emerald-600" />
            </>}
          </div>

          {pieData.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-4 mt-1">
              <p className="text-sm font-semibold text-slate-700 mb-3">Répartition des thèmes</p>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={42} outerRadius={65} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-4 mt-2">
                {pieData.map(d => (
                  <div key={d.name} className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                    <span className="text-xs text-slate-500">{d.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Thèmes récents */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <p className="font-semibold text-slate-800 text-sm">Thèmes récents</p>
            <Link to={user?.role === 'etudiant' ? '/mes-themes' : '/themes'}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
              Voir tout <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {themes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-slate-300">
                <BookOpen size={32} className="mb-2" />
                <p className="text-sm text-slate-400">Aucun thème</p>
              </div>
            ) : themes.slice(0, 5).map(t => (
              <div key={t.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
                  <BookOpen size={14} className="text-indigo-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{t.titre}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{new Date(t.date_proposition).toLocaleDateString('fr-FR')}</p>
                </div>
                <StatusPill status={t.statut} />
              </div>
            ))}
          </div>
        </div>

        {/* Rapports récents */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <p className="font-semibold text-slate-800 text-sm">Rapports récents</p>
            <Link to={user?.role === 'etudiant' ? '/mes-rapports' : '/rapports'}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
              Voir tout <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {rapports.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-slate-300">
                <FileText size={32} className="mb-2" />
                <p className="text-sm text-slate-400">Aucun rapport</p>
              </div>
            ) : rapports.slice(0, 5).map(r => (
              <div key={r.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                  <FileText size={14} className="text-emerald-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{r.titre}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{new Date(r.date_soumission).toLocaleDateString('fr-FR')}</p>
                </div>
                <StatusPill status={r.statut} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
