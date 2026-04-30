import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Sidebar from './components/Layout/Sidebar';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CondominosPage from './pages/CondominosPage';
import UnidadesPage from './pages/UnidadesPage';
import GaragensPage from './pages/GaragensPage';
import UtensiliosPage from './pages/UtensiliosPage';
import ChatPage from './pages/ChatPage';
import ReservasPage from './pages/ReservasPage';
import DocumentosPage from './pages/DocumentosPage';

function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        {children}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/dashboard" element={
            <PrivateRoute><AppLayout><DashboardPage /></AppLayout></PrivateRoute>
          } />
          <Route path="/condominos" element={
            <PrivateRoute><AppLayout><CondominosPage /></AppLayout></PrivateRoute>
          } />
          <Route path="/unidades" element={
            <PrivateRoute><AppLayout><UnidadesPage /></AppLayout></PrivateRoute>
          } />
          <Route path="/garagens" element={
            <PrivateRoute><AppLayout><GaragensPage /></AppLayout></PrivateRoute>
          } />
          <Route path="/utensilios" element={
            <PrivateRoute><AppLayout><UtensiliosPage /></AppLayout></PrivateRoute>
          } />
          <Route path="/chat" element={
            <PrivateRoute><AppLayout><ChatPage /></AppLayout></PrivateRoute>
          } />
          <Route path="/reservas" element={
            <PrivateRoute><AppLayout><ReservasPage /></AppLayout></PrivateRoute>
          } />
          <Route path="/documentos" element={
            <PrivateRoute><AppLayout><DocumentosPage /></AppLayout></PrivateRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
