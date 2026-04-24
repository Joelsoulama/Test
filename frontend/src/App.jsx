import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import { ToastProvider } from './components/Toast';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import SoumissionTheme from './pages/SoumissionTheme';
import SoumissionRapport from './pages/SoumissionRapport';
import ListeThemes from './pages/ListeThemes';
import ListeRapports from './pages/ListeRapports';
import RapportPlagiat from './pages/RapportPlagiat';
import SessionsDepot from './pages/SessionsDepot';

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          <Route path="/dashboard" element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          } />

          <Route path="/themes/nouveau" element={
            <ProtectedRoute roles={['etudiant']}><SoumissionTheme /></ProtectedRoute>
          } />

          <Route path="/rapports/nouveau" element={
            <ProtectedRoute roles={['etudiant']}><SoumissionRapport /></ProtectedRoute>
          } />

          <Route path="/themes" element={
            <ProtectedRoute roles={['da', 'coordonnateur']}><ListeThemes /></ProtectedRoute>
          } />

          <Route path="/mes-themes" element={
            <ProtectedRoute roles={['etudiant']}><ListeThemes /></ProtectedRoute>
          } />

          <Route path="/rapports" element={
            <ProtectedRoute roles={['da', 'coordonnateur']}><ListeRapports /></ProtectedRoute>
          } />

          <Route path="/mes-rapports" element={
            <ProtectedRoute roles={['etudiant']}><ListeRapports /></ProtectedRoute>
          } />

          <Route path="/rapports/:id" element={
            <ProtectedRoute><RapportPlagiat /></ProtectedRoute>
          } />

          <Route path="/sessions-depot" element={
            <ProtectedRoute roles={['da']}><SessionsDepot /></ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
