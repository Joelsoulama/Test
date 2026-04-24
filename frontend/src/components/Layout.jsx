import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, FileText, BookOpen, Calendar,
  LogOut, Menu, X, ShieldCheck,
} from 'lucide-react';

const NAV = {
  etudiant: [
    { to: '/dashboard',    icon: LayoutDashboard, label: 'Tableau de bord' },
    { to: '/mes-themes',   icon: BookOpen,         label: 'Mes thèmes'      },
    { to: '/mes-rapports', icon: FileText,          label: 'Mes rapports'    },
  ],
  da: [
    { to: '/dashboard',      icon: LayoutDashboard, label: 'Tableau de bord'   },
    { to: '/themes',         icon: BookOpen,         label: 'Thèmes'            },
    { to: '/rapports',       icon: FileText,          label: 'Rapports'          },
    { to: '/sessions-depot', icon: Calendar,          label: 'Sessions de dépôt' },
  ],
  coordonnateur: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Tableau de bord'  },
    { to: '/themes',    icon: BookOpen,         label: 'Valider thèmes'   },
    { to: '/rapports',  icon: FileText,          label: 'Valider rapports' },
  ],
};

const ROLE_LABEL = {
  etudiant:      'Étudiant',
  da:            'Directeur Académique',
  coordonnateur: 'Coordonnateur',
};

function Sidebar({ onClose }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate  = useNavigate();
  const links     = NAV[user?.role] || [];
  const initials  = `${user?.prenom?.[0] || ''}${user?.nom?.[0] || ''}`.toUpperCase();

  return (
    <div className="flex flex-col h-full bg-slate-900">

      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <ShieldCheck size={16} className="text-white" />
          </div>
          <span className="text-white font-bold text-sm">PlagiatDetect</span>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 transition-colors">
            <X size={17} />
          </button>
        )}
      </div>

      {/* Utilisateur */}
      <div className="px-4 py-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-white font-medium text-sm truncate">{user?.prenom} {user?.nom}</p>
            <p className="text-slate-500 text-xs mt-0.5">{ROLE_LABEL[user?.role] || user?.role}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <p className="text-slate-600 text-xs font-semibold uppercase tracking-widest px-2 mb-2">Menu</p>
        {links.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to;
          return (
            <Link key={to} to={to} onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}>
              <Icon size={16} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Déconnexion */}
      <div className="px-3 pb-5 pt-3 border-t border-slate-800">
        <button
          onClick={async () => { await logout(); navigate('/login'); }}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors">
          <LogOut size={16} />
          Déconnexion
        </button>
      </div>
    </div>
  );
}

export default function Layout({ children }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">

      {/* Sidebar desktop */}
      <div className="hidden lg:block w-60 shrink-0 h-full">
        <Sidebar />
      </div>

      {/* Overlay mobile */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-60 shadow-xl">
            <Sidebar onClose={() => setOpen(false)} />
          </div>
        </div>
      )}

      {/* Zone principale */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Topbar mobile */}
        <header className="lg:hidden flex items-center gap-4 px-5 py-3.5 bg-white border-b border-slate-200">
          <button onClick={() => setOpen(true)} className="text-slate-500 hover:text-slate-700">
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
              <ShieldCheck size={13} className="text-white" />
            </div>
            <span className="font-bold text-slate-800 text-sm">PlagiatDetect</span>
          </div>
        </header>

        {/* Contenu */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto px-6 py-7 fade-up">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
