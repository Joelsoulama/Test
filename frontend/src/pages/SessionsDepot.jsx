import { useState } from 'react';
import { useApiData } from '../hooks/useApiData';
import Layout from '../components/Layout';
import api from '../services/api';
import { Calendar, Plus, Power, PowerOff, X, Clock, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { notify } from '../components/Toast';

const TYPE_CFG = {
  theme:   { cls: 'bg-indigo-100 text-indigo-700', label: 'Thème' },
  rapport: { cls: 'bg-emerald-100 text-emerald-700', label: 'Rapport' },
  test:    { cls: 'bg-amber-100 text-amber-700', label: 'Test' },
};

export default function SessionsDepot() {
  const { data: sessions, loading, refetch } = useApiData('/sessions-depot');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ titre: '', type: 'rapport', date_ouverture: '', date_fermeture: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      await api.post('/sessions-depot', form);
      notify.success('Session créée avec succès');
      setShowForm(false);
      setForm({ titre: '', type: 'rapport', date_ouverture: '', date_fermeture: '' });
      refetch();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création');
    } finally { setSaving(false); }
  };

  const toggle = async (id) => {
    await api.patch(`/sessions-depot/${id}/toggle`);
    refetch();
    notify.info('Statut de la session mis à jour');
  };

  const open = sessions.filter(s => s.est_ouverte).length;
  const total = sessions.length;

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Sessions de dépôt</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            <span className="text-emerald-600 font-semibold">{open} ouverte{open !== 1 ? 's' : ''}</span>
            {' '}sur {total} session{total !== 1 ? 's' : ''}
          </p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className={showForm ? 'btn-ghost py-2 px-4' : 'btn-primary py-2 px-4'}>
          {showForm ? <><X size={15} />Annuler</> : <><Plus size={15} />Nouvelle session</>}
        </button>
      </div>

      {showForm && (
        <div className="card p-5 mb-5 animate-fade-in">
          <p className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
            <Calendar size={15} className="text-indigo-500" /> Créer une session
          </p>
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg px-3.5 py-3 mb-4 text-sm">
              <AlertCircle size={14} className="shrink-0" />{error}
            </div>
          )}
          <form onSubmit={handleCreate} className="grid sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Titre</label>
              <input type="text" value={form.titre} onChange={e => setForm({ ...form, titre: e.target.value })}
                placeholder="Ex : Session dépôt rapports S2 2024" required className="input" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Type</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="input">
                <option value="theme">Thème</option>
                <option value="rapport">Rapport</option>
                <option value="test">Test</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Date d'ouverture</label>
              <input type="datetime-local" value={form.date_ouverture}
                onChange={e => setForm({ ...form, date_ouverture: e.target.value })} required className="input" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Date de fermeture</label>
              <input type="datetime-local" value={form.date_fermeture}
                onChange={e => setForm({ ...form, date_fermeture: e.target.value })} required className="input" />
            </div>
            <div className="sm:col-span-2 flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setShowForm(false)} className="btn-ghost py-2 px-4">Annuler</button>
              <button type="submit" disabled={saving} className="btn-primary py-2 px-4">
                {saving ? 'Création...' : 'Créer'}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-400 gap-2">
          <Loader2 size={18} className="animate-spin" /> Chargement...
        </div>
      ) : sessions.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-16 text-slate-300">
          <Calendar size={40} className="mb-2" />
          <p className="font-medium text-slate-400">Aucune session créée</p>
          <p className="text-sm mt-1">Créez votre première session de dépôt</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {sessions.map((s, i) => {
            const tc = TYPE_CFG[s.type] || TYPE_CFG.rapport;
            return (
              <div key={s.id}
                className={`card p-4 flex flex-col gap-3 animate-fade-in ${s.est_ouverte ? 'ring-2 ring-emerald-200' : ''}`}
                style={{ animationDelay: `${i * 40}ms` }}>
                <div className="flex items-start justify-between">
                  <span className={`text-xs font-semibold px-2 py-1 rounded-md ${tc.cls}`}>{tc.label}</span>
                  <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-md ${
                    s.est_ouverte ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {s.est_ouverte ? 'Ouverte' : 'Fermée'}
                  </span>
                </div>

                <p className="font-semibold text-slate-800 text-sm leading-snug">{s.titre}</p>

                <div className="space-y-1.5 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <CheckCircle size={11} className="text-emerald-500 shrink-0" />
                    <span>Ouverture : <span className="font-medium text-slate-700">{new Date(s.date_ouverture).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</span></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={11} className="text-red-400 shrink-0" />
                    <span>Fermeture : <span className="font-medium text-slate-700">{new Date(s.date_fermeture).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</span></span>
                  </div>
                </div>

                <button onClick={() => toggle(s.id)}
                  className={`mt-auto flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    s.est_ouverte
                      ? 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}>
                  {s.est_ouverte ? <><PowerOff size={12} />Fermer</> : <><Power size={12} />Ouvrir</>}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </Layout>
  );
}
