import toast, { Toaster } from 'react-hot-toast';
import { CheckCircle, XCircle, AlertTriangle, Info } from 'lucide-react';

export function ToastProvider() {
  return (
    <Toaster
      position="bottom-right"
      gutter={10}
      toastOptions={{
        duration: 4000,
        style: {
          background: '#fff',
          color: '#0f172a',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '14px 18px',
          fontSize: '14px',
          fontWeight: '500',
          boxShadow: '0 10px 40px rgba(0,0,0,.12)',
          maxWidth: '380px',
        },
      }}
    />
  );
}

export const notify = {
  success: (msg) => toast.custom(() => (
    <div className="flex items-center gap-3 bg-white border border-emerald-200 rounded-2xl px-4 py-3.5 shadow-xl shadow-emerald-100/50 min-w-[280px]">
      <div className="w-8 h-8 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
        <CheckCircle size={16} className="text-emerald-600" />
      </div>
      <p className="text-sm font-semibold text-slate-800">{msg}</p>
    </div>
  )),
  error: (msg) => toast.custom(() => (
    <div className="flex items-center gap-3 bg-white border border-red-200 rounded-2xl px-4 py-3.5 shadow-xl shadow-red-100/50 min-w-[280px]">
      <div className="w-8 h-8 bg-red-100 rounded-xl flex items-center justify-center shrink-0">
        <XCircle size={16} className="text-red-600" />
      </div>
      <p className="text-sm font-semibold text-slate-800">{msg}</p>
    </div>
  )),
  warning: (msg) => toast.custom(() => (
    <div className="flex items-center gap-3 bg-white border border-amber-200 rounded-2xl px-4 py-3.5 shadow-xl shadow-amber-100/50 min-w-[280px]">
      <div className="w-8 h-8 bg-amber-100 rounded-xl flex items-center justify-center shrink-0">
        <AlertTriangle size={16} className="text-amber-600" />
      </div>
      <p className="text-sm font-semibold text-slate-800">{msg}</p>
    </div>
  )),
  info: (msg) => toast.custom(() => (
    <div className="flex items-center gap-3 bg-white border border-blue-200 rounded-2xl px-4 py-3.5 shadow-xl shadow-blue-100/50 min-w-[280px]">
      <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
        <Info size={16} className="text-blue-600" />
      </div>
      <p className="text-sm font-semibold text-slate-800">{msg}</p>
    </div>
  )),
};
