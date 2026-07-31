import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { LogOut, Home, FolderKanban, Activity } from 'lucide-react';
import { api } from '../lib/api';

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      // Ignora erro no logout da API, limpa localmente
    } finally {
      logout();
      navigate('/login');
    }
  };

  return (
    <div className="layout-container">
      <aside className="sidebar">
        <div className="sidebar-logo">G-CANVAS</div>
        
        <nav className="sidebar-nav">
          <Link to="/dashboard" className={`sidebar-link ${location.pathname === '/dashboard' ? 'active' : ''}`}>
            <Home size={16} /> Dashboard
          </Link>
          <Link to="/dashboard/projects" className={`sidebar-link ${location.pathname.includes('/projects') ? 'active' : ''}`}>
            <FolderKanban size={16} /> Projetos
          </Link>
          <Link to="/dashboard/diagnostics" className={`sidebar-link ${location.pathname.includes('/diagnostics') ? 'active' : ''}`}>
            <Activity size={16} /> Diagnóstico
          </Link>
        </nav>

        <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid var(--bo)' }}>
          <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '12px' }}>
            {user?.email}
          </div>
          <button onClick={handleLogout} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <LogOut size={12} /> Sair
          </button>
        </div>
      </aside>
      
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
