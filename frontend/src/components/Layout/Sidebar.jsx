import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { section: 'Principal', items: [
    { to: '/dashboard', icon: '📊', label: 'Dashboard' },
    { to: '/chat', icon: '💬', label: 'Chat Geral' },
  ]},
  { section: 'Cadastros', items: [
    { to: '/condominos', icon: '👥', label: 'Condôminos' },
    { to: '/unidades', icon: '🏢', label: 'Unidades' },
    { to: '/garagens', icon: '🚗', label: 'Garagens' },
    { to: '/utensilios', icon: '🍽️', label: 'Utensílios' },
  ]},
  { section: 'Salão de Festas', items: [
    { to: '/reservas', icon: '📅', label: 'Reservas' },
    { to: '/documentos', icon: '📄', label: 'Documentos' },
  ]},
];

function getInitials(nome = '') {
  return nome.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
}

function getRoleLabel(papel) {
  const map = { ADMIN: 'Administrador', SINDICO: 'Síndico', SUBSINDICO: 'Subsíndico', CONDOMINO: 'Condômino' };
  return map[papel] || papel;
}

export default function Sidebar() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>🏛️ CondoGest</h1>
        <p>Sistema de Condomínio</p>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(section => (
          <div key={section.section}>
            <div className="nav-section-label">{section.section}</div>
            {section.items.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-user">
        <div className="sidebar-user-info">
          <div className="user-avatar">{getInitials(usuario?.nome)}</div>
          <div className="user-details">
            <div className="user-name">{usuario?.nome}</div>
            <div className="user-role">{getRoleLabel(usuario?.papel)}</div>
          </div>
          <button className="btn-logout" onClick={handleLogout} title="Sair">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
      </div>
    </aside>
  );
}
