import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import api from '../services/api';
import { ArrowLeft, AlertTriangle, CheckCircle, Clock, FileText, User, Award, Loader2 } from 'lucide-react';
import { notify } from '../components/Toast';

function Gauge({ score }) {
  const pct = Math.min(score, 100);
  const r = 50;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  const color = score > 50 ? '#ef4444' : score > 25 ? '#f59e0b' : '#10b981';
  const label = score > 50 ? 'Plagiat élevé' : score > 25 ? 'Plagiat modéré' : 'Contenu original';

  return (
    <div className="card p-5">
      <p className="text-sm font-semibold text-slate-700 mb-4">Résultat de l'analyse</p>
      <div className="flex items-center gap-6">
        <div className="relative w-32 h-32 shrink-0">
          <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
            <circle cx="60" cy="60" r={r} fill="none" stroke="#e2e8f0" strokeWidth="8" />
            <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="8"
              strokeDasharray={`${dash} ${circ - dash}`} strokeLinecap="round"
              style={{ transition: 'stroke-dasharray 0.8s ease' }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold" style={{ color }}>{score}%</span>
            <span className="text-[10px] text-slate-500 font-medium mt-0.5">similarité</span>
          </div>
        </div>
        <div className="flex-1">
          <p className="text-base font-bold mb-3" style={{ color }}>{label}</p>
          <div className="space-y-1.5 text-xs text-slate-500">
            {[['0–25%', 'Original', '#10b981'], ['25–50%', 'Modéré', '#f59e0b'], ['50–100%', 'Élevé', '#ef4444']].map(([range, lbl, c]) => (
              <div key={range} className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: c }} />
                <span className="font-semibold" style={{ color: c }}>{range}</span>
                <span>— {lbl}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RapportPlagiat() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [rapport, setRapport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noteForm, setNoteForm] = useState({ note: '', decision: 'admis' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/rapports/${id}`).then(r => setRapport(r.data)).finally(() => setLoading(false));
  }, [id]);

  const saveNote = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await api.post(`/rapports/${id}/note`, noteForm);
      notify.success('Note enregistrée avec succès');
      const r = await api.get(`/rapports/${id}`);
      setRapport(r.data);
    } catch { notify.error('Erreur lors de l\'enregistrement'); }
    finally { setSaving(false); }
  };

  if (loading) return (
    <Layout>
      <div className="flex items-center justify-center h-64 text-slate-400 gap-2">
        <Loader2 size={18} className="animate-spin" /> Chargement...
      </div>
    </Layout>
  );
  if (!rapport) return <Layout><p className="text-slate-500">Rapport introuvable.</p></Layout>;

  const test = rapport.test_plagiat;
  const score = test?.score_similarite ?? 0;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="btn-ghost p-2"><ArrowLeft size={18} /></button>
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-slate-900 truncate">{rapport.titre}</h1>
            <p className="text-slate-500 text-sm mt-0.5">Rapport de plagiat détaillé</p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Informations */}
          <div className="card p-5">
            <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <FileText size={15} className="text-indigo-500" />Informations
            </p>
            <div className="grid sm:grid-cols-3 gap-3">
              {[
                { label: 'Étudiant', value: `${rapport.etudiant?.user?.prenom} ${rapport.etudiant?.user?.nom}`, icon: User },
                { label: 'Soumis le', value: new Date(rapport.date_soumission).toLocaleDateString('fr-FR'), icon: Clock },
                { label: 'Statut', value: rapport.statut, icon: CheckCircle },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">{label}</p>
                  <div className="flex items-center gap-1.5">
                    <Icon size={13} className="text-slate-400 shrink-0" />
                    <p className="text-sm font-medium text-slate-700 capitalize">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Résultat plagiat */}
          {test ? (
            test.statut === 'termine' ? (
              <>
                <Gauge score={score} />
                {test.sources_detectees?.length > 0 && (
                  <div className="card p-5">
                    <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                      <AlertTriangle size={15} className="text-amber-500" /> Sources similaires détectées
                    </p>
                    <div className="space-y-2">
                      {test.sources_detectees.map((src, i) => {
                        const c = src.score > 50 ? 'bg-red-50 border-red-200 text-red-700' : src.score > 25 ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700';
                        return (
                          <div key={i} className={`flex items-center justify-between p-3 rounded-lg border ${c}`}>
                            <span className="text-sm font-medium">Rapport #{src.id}</span>
                            <span className="text-sm font-bold">{src.score}%</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="card p-5 flex items-center gap-3">
                <Loader2 size={20} className="animate-spin text-amber-500 shrink-0" />
                <div>
                  <p className="font-medium text-slate-800 text-sm">Analyse en cours...</p>
                  <p className="text-xs text-slate-500 mt-0.5">Le résultat sera disponible dans quelques instants</p>
                </div>
              </div>
            )
          ) : (
            <div className="card p-8 flex flex-col items-center text-slate-300">
              <Clock size={32} className="mb-2" />
              <p className="text-sm">Analyse non disponible</p>
            </div>
          )}

          {/* Note finale */}
          {rapport.note_finale ? (
            <div className="card p-5">
              <p className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <Award size={15} className="text-indigo-500" />Note finale
              </p>
              <div className="flex items-center gap-5">
                <div className="w-20 h-20 bg-indigo-600 rounded-lg flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-white">{rapport.note_finale.note}</span>
                  <span className="text-xs text-white/70 font-medium">/20</span>
                </div>
                <div>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold ${
                    rapport.note_finale.decision === 'admis' ? 'bg-emerald-100 text-emerald-700' :
                    rapport.note_finale.decision === 'ajourné' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {rapport.note_finale.decision}
                  </span>
                  <p className="text-xs text-slate-400 mt-2">Attribuée le {new Date(rapport.note_finale.date_note).toLocaleDateString('fr-FR')}</p>
                </div>
              </div>
            </div>
          ) : user?.role === 'da' && rapport.statut === 'valide' && (
            <div className="card p-5">
              <p className="text-sm font-semibold text-slate-700 mb-3">Attribuer une note finale</p>
              <form onSubmit={saveNote} className="flex flex-col sm:flex-row gap-2">
                <input type="number" min="0" max="20" step="0.5" value={noteForm.note} required
                  onChange={e => setNoteForm(f => ({ ...f, note: e.target.value }))}
                  placeholder="Note /20" className="input w-28" />
                <select value={noteForm.decision} onChange={e => setNoteForm(f => ({ ...f, decision: e.target.value }))} className="input flex-1">
                  <option value="admis">Admis</option>
                  <option value="ajourné">Ajourné</option>
                  <option value="en_deliberation">En délibération</option>
                </select>
                <button type="submit" disabled={saving} className="btn-primary px-5">
                  {saving ? 'Enregistrement...' : 'Enregistrer'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
