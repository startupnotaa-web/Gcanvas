import { Outlet, Link, useLocation, useNavigate, matchPath } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { LogOut, ArrowLeft, Hexagon, Home, FolderKanban, Activity, BarChart, FileText, Presentation, Settings, Search, Users, Target, Download } from 'lucide-react';
import { api } from '../lib/api';
import { routes } from '../lib/routes';
import { useProjectStore } from '../store/useProjectStore';
import { Logo } from './Logo';
import { useEffect } from 'react';

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const store = useProjectStore();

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

  // Check if we are inside a project context
  const matchProject = matchPath({ path: '/app/projeto/:id/*' }, location.pathname);
  const projectId = matchProject?.params.id;

  const storeProjectId = store.projectId;
  const loadProject = store.loadProject;
  const loadError = store.loadError;

  useEffect(() => {
    if (projectId && storeProjectId !== projectId && !loadError) {
      loadProject(projectId);
    }
  }, [projectId, storeProjectId, loadProject, loadError]);

  const renderNav = () => {
    if (projectId) {
      // Navegação contextual do projeto
      return (
        <nav className="sidebar-nav">
          <button className="sidebar-link" onClick={() => navigate(routes.projetos())} style={{ background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left', padding: '8px 12px', marginBottom: '16px' }}>
            <ArrowLeft size={16} /> Voltar aos Projetos
          </button>
          
          <div style={{ padding: '0 12px', marginBottom: '24px' }}>
            <div style={{ fontSize: '10px', color: 'var(--text-3)', textTransform: 'uppercase', marginBottom: '4px' }}>Projeto Atual</div>
            <div style={{ color: 'var(--text-1)', fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {store.projectName || 'Carregando...'}
            </div>
          </div>

          <Link to={routes.canvasBase(projectId)} className={`sidebar-link ${location.pathname.includes('/canvas') ? 'active' : ''}`}>
            <Hexagon size={16} /> G-Canvas
          </Link>
          <Link to={routes.pnBase(projectId)} className={`sidebar-link ${location.pathname.includes('/pn') ? 'active' : ''}`}>
            <FileText size={16} /> Plano de Negócios
          </Link>
          <Link to={routes.diagnostico(projectId)} className={`sidebar-link ${location.pathname.includes('/diagnostico') ? 'active' : ''}`}>
            <Activity size={16} /> Diagnóstico
          </Link>
          <Link to={routes.validacao(projectId)} className={`sidebar-link ${location.pathname.includes('/validacao') ? 'active' : ''}`}>
            <BarChart size={16} /> Validação PMF
          </Link>
          <Link to={routes.pitch(projectId)} className={`sidebar-link ${location.pathname.includes('/pitch') ? 'active' : ''}`}>
            <Presentation size={16} /> Pitch Deck
          </Link>

          <div style={{ padding: '0 12px', marginTop: '24px', marginBottom: '8px' }}>
            <div style={{ fontSize: '10px', color: 'var(--text-3)', textTransform: 'uppercase' }}>Ferramentas</div>
          </div>
          
          <Link to={routes.mercado(projectId)} className={`sidebar-link ${location.pathname.includes('/mercado') ? 'active' : ''}`}>
            <Search size={16} /> Mercado (IA)
          </Link>
          <Link to={routes.equipe(projectId)} className={`sidebar-link ${location.pathname.includes('/equipe') ? 'active' : ''}`}>
            <Users size={16} /> Equipe
          </Link>
          <Link to={routes.investidores(projectId)} className={`sidebar-link ${location.pathname.includes('/investidores') ? 'active' : ''}`}>
            <Target size={16} /> Investidores
          </Link>
          <Link to={routes.exportar(projectId)} className={`sidebar-link ${location.pathname.includes('/exportar') ? 'active' : ''}`}>
            <Download size={16} /> Exportar
          </Link>

          <div style={{ padding: '0 12px', marginTop: '24px', marginBottom: '8px' }} />
          <Link to={routes.configuracoes()} className={`sidebar-link ${location.pathname.includes('/configuracoes') ? 'active' : ''}`}>
            <Settings size={16} /> Configurações
          </Link>
        </nav>
      );
    }

    // Navegação global
    return (
      <nav className="sidebar-nav">
        <Link to={routes.dashboard()} className={`sidebar-link ${location.pathname === routes.dashboard() ? 'active' : ''}`}>
          <Home size={16} /> Dashboard
        </Link>
        <Link to={routes.projetos()} className={`sidebar-link ${location.pathname.includes(routes.projetos()) ? 'active' : ''}`}>
          <FolderKanban size={16} /> Projetos
        </Link>
        <Link to={routes.configuracoes()} className={`sidebar-link ${location.pathname.includes('/configuracoes') ? 'active' : ''}`}>
          <Settings size={16} /> Configurações
        </Link>
      </nav>
    );
  };

  return (
    <div className="layout-container">
      <aside className="sidebar">
        <div className="sidebar-logo" style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
          <Logo variant="full" size={32} color="gradient" />
        </div>
        
        {renderNav()}

        <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid var(--border-1)' }}>
          <div style={{ fontSize: '10px', color: 'var(--text-3)', marginBottom: '12px' }}>
            {user?.email}
          </div>
          <button onClick={handleLogout} style={{ 
            width: '100%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            gap: '8px',
            background: 'transparent',
            border: 'none',
            color: 'var(--text-2)',
            cursor: 'pointer',
            padding: '8px'
          }}>
            <LogOut size={14} /> Sair
          </button>
        </div>
      </aside>
      
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
