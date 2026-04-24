import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Mail, Lock, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';

const DEMO = [
  { role: 'Directeur Académique', email: 'da@test.com',       tag: 'DA', color: 'bg-violet-100 text-violet-700' },
  { role: 'Coordonnateur',        email: 'coord@test.com',    tag: 'CO', color: 'bg-emerald-100 text-emerald-700' },
  { role: 'Étudiant',             email: 'etudiant@test.com', tag: 'ET', color: 'bg-blue-100 text-blue-700' },
];

export default function LoginPage() {
  const [form, setForm]       = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try { await login(form.email, form.password); navigate('/dashboard'); }
    catch { setError('Email ou mot de passe incorrect.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex bg-slate-50">

      {/* Panneau gauche */}
      <div className="hidden lg:flex flex-col justify-between w-5/12 bg-slate-900 p-12">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center">
            <ShieldCheck size={18} className="text-white" />
          </div>
          <span className="text-white font-bold text-base">PlagiatDetect</span>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">Plateforme académique</p>
            <h1 className="text-3xl font-bold text-white leading-snug">
              Détection de plagiat<br />pour travaux académiques
            </h1>
            <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
              Algorithme de similarité cosinus et shingling pour garantir l'originalité des travaux soumis.
            </p>
          </div>
          <div className="space-y-2 text-sm text-slate-400">
            <p className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />Détection automatique au dépôt</p>
            <p className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />Rapports détaillés avec sources</p>
            <p className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />Gestion multi-rôles intégrée</p>
          </div>
        </div>

        <p className="text-slate-600 text-xs">© 2024 PlagiatDetect</p>
      </div>

      {/* Panneau droit — formulaire */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm space-y-7 fade-up">

          {/* Logo mobile */}
          <div className="lg:hidden flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center">
              <ShieldCheck size={18} className="text-white" />
            </div>
            <span className="font-bold text-slate-800">PlagiatDetect</span>
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900">Connexion</h2>
            <p className="text-slate-500 text-sm mt-1">Accédez à votre espace de travail</p>
          </div>

          {error && (
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-red-50 border border-red-200">
              <span className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-xs font-bold shrink-0">!</span>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">Adresse email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="email" value={form.email} required
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="votre@email.com"
                  className="input pl-10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">Mot de passe</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type={showPwd ? 'text' : 'password'} value={form.password} required
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="input pl-10 pr-10"
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full justify-center py-2.5 mt-1">
              {loading
                ? <><Loader2 size={15} className="animate-spin" /> Connexion...</>
                : <><span>Se connecter</span><ArrowRight size={15} /></>
              }
            </button>
          </form>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-xs text-slate-400">Comptes de démonstration</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          <div className="space-y-2">
            {DEMO.map(acc => (
              <button key={acc.email}
                onClick={() => setForm({ email: acc.email, password: 'password' })}
                className="w-full flex items-center gap-3 p-3.5 bg-white border border-slate-200 rounded-xl hover:border-indigo-300 hover:bg-slate-50 transition-all text-left group">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${acc.color}`}>
                  {acc.tag}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{acc.role}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{acc.email}</p>
                </div>
                <ArrowRight size={14} className="text-slate-300 group-hover:text-indigo-500 transition-colors shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
