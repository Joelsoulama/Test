import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../services/api';
import { BookOpen, ArrowLeft, Send, AlertCircle, Loader2 } from 'lucide-react';
import { notify } from '../components/Toast';

export default function SoumissionTheme() {
  const [form, setForm] = useState({ titre: '', description: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    try { await api.post('/themes', form); notify.success('Thème soumis avec succès'); navigate('/mes-themes'); }
    catch (err) { setError(err.response?.data?.message || 'Erreur lors de la soumission'); }
    finally { setLoading(false); }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="btn-ghost p-2"><ArrowLeft size={18} /></button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Soumettre un thème</h1>
            <p className="text-slate-500 text-sm mt-0.5">Proposez votre sujet de mémoire ou projet</p>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 pb-5 mb-5 border-b border-slate-200">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center shrink-0">
              <BookOpen size={18} className="text-indigo-600" />
            </div>
            <div>
              <p className="font-semibold text-slate-800 text-sm">Nouveau thème</p>
              <p className="text-xs text-slate-500 mt-0.5">Une analyse anti-plagiat sera lancée automatiquement</p>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg px-3.5 py-3 mb-4 text-sm">
              <AlertCircle size={15} className="shrink-0" />{error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Titre <span className="text-red-500">*</span>
              </label>
              <input type="text" value={form.titre} onChange={e => setForm({ ...form, titre: e.target.value })}
                placeholder="Ex : Conception d'un système de gestion..." required maxLength={255} className="input" />
              <p className="text-xs text-slate-400 mt-1 text-right">{form.titre.length}/255</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Décrivez votre thème : contexte, objectifs, méthodologie..." required rows={6}
                className="input resize-none" />
            </div>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => navigate(-1)} className="btn-ghost flex-1 justify-center py-2.5">
                Annuler
              </button>
              <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center py-2.5">
                {loading ? <><Loader2 size={15} className="animate-spin" /> Soumission...</> : <><Send size={15} />Soumettre</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
