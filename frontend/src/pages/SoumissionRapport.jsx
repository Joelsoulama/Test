import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../services/api';
import { FileText, ArrowLeft, Send, AlertCircle, Upload, File, X, Loader2 } from 'lucide-react';
import { notify } from '../components/Toast';

export default function SoumissionRapport() {
  const [form, setForm] = useState({ titre: '', fichier: null });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [drag, setDrag] = useState(false);
  const navigate = useNavigate();

  const handleFile = (file) => {
    if (!file) return;
    const ok = ['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain'];
    if (!ok.includes(file.type)) return setError('Format non supporté. Utilisez PDF, DOC, DOCX ou TXT.');
    if (file.size > 20 * 1024 * 1024) return setError('Fichier trop volumineux (max 20 Mo).');
    setError(''); setForm(f => ({ ...f, fichier: file }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fichier) return setError('Veuillez sélectionner un fichier');
    setLoading(true); setError('');
    const fd = new FormData();
    fd.append('titre', form.titre); fd.append('fichier', form.fichier);
    try { await api.post('/rapports', fd, { headers: { 'Content-Type': 'multipart/form-data' } }); notify.success('Rapport soumis avec succès'); navigate('/mes-rapports'); }
    catch (err) { setError(err.response?.data?.message || 'Erreur lors de la soumission'); }
    finally { setLoading(false); }
  };

  const fmt = b => b > 1048576 ? `${(b/1048576).toFixed(1)} Mo` : `${(b/1024).toFixed(0)} Ko`;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="btn-ghost p-2"><ArrowLeft size={18} /></button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Soumettre un rapport</h1>
            <p className="text-slate-500 text-sm mt-0.5">Déposez votre rapport final pour analyse</p>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 pb-5 mb-5 border-b border-slate-200">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center shrink-0">
              <FileText size={18} className="text-emerald-600" />
            </div>
            <div>
              <p className="font-semibold text-slate-800 text-sm">Nouveau rapport</p>
              <p className="text-xs text-slate-500 mt-0.5">PDF, DOC, DOCX, TXT — Max 20 Mo</p>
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
                placeholder="Ex : Rapport de stage — Développement d'une application..." required className="input" />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Fichier <span className="text-red-500">*</span>
              </label>
              {form.fichier ? (
                <div className="flex items-center gap-3 p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg">
                  <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center shrink-0">
                    <File size={16} className="text-emerald-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{form.fichier.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{fmt(form.fichier.size)}</p>
                  </div>
                  <button type="button" onClick={() => setForm(f => ({ ...f, fichier: null }))}
                    className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-100 text-slate-400 hover:text-red-600 transition-colors">
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <div
                  onDragOver={e => { e.preventDefault(); setDrag(true); }}
                  onDragLeave={() => setDrag(false)}
                  onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
                  onClick={() => document.getElementById('file-input').click()}
                  className={`flex flex-col items-center justify-center gap-2 p-8 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                    drag ? 'border-indigo-400 bg-indigo-50' : 'border-slate-300 hover:border-indigo-300 hover:bg-slate-50'
                  }`}>
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${drag ? 'bg-indigo-100' : 'bg-slate-100'}`}>
                    <Upload size={20} className={drag ? 'text-indigo-500' : 'text-slate-400'} />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-slate-700">Glissez votre fichier ici</p>
                    <p className="text-xs text-slate-400 mt-0.5">ou <span className="text-indigo-600 font-semibold">cliquez pour parcourir</span></p>
                  </div>
                  <input id="file-input" type="file" accept=".pdf,.doc,.docx,.txt" className="hidden"
                    onChange={e => handleFile(e.target.files[0])} />
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => navigate(-1)} className="btn-ghost flex-1 justify-center py-2.5">
                Annuler
              </button>
              <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center py-2.5">
                {loading ? <><Loader2 size={15} className="animate-spin" /> Envoi...</> : <><Send size={15} />Soumettre</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
