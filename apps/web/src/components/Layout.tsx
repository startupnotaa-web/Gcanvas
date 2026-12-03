import { Outlet, Link, useLocation, useNavigate, matchPath } from 'react-router-dom';
import { Suspense, useEffect, useState } from 'react';
import { Menu as MenuIcon, LogOut, Settings } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useProjectStore } from '../store/useProjectStore';
import { api } from '../lib/api';
import { routes } from '../lib/routes';
import { AppNav } from './AppNav';
import { Drawer } from './Drawer';
import { GlossarioProvider } from './GlossarioContexto';
 nick
import { LatticeLoader } from './LatticeLoader';

 main
import { Menu } from './Menu';
import { ProjectSwitcher } from './ProjectSwitcher';
import { SaveIndicator } from './SaveIndicator';
import { ToastProvider } from './Toast';

/**
 * Casca do painel: navegação à esquerda (gaveta no celular), barra superior com projeto,
 * estado de salvamento e usuário, e o conteúdo da página.
 */
export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const storeProjectId = useProjectStore((state) => state.projectId);
  const loadProject = useProjectStore((state) => state.loadProject);
  const loadError = useProjectStore((state) => state.loadError);
  const [navOpen, setNavOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignora erro no logout da API, limpa localmente
    } finally {
      logout();
      navigate('/login');
    }
  };

  const matchProject = matchPath({ path: '/app/projeto/:id/*' }, location.pathname);
  const projectId = matchProject?.params.id;

  useEffect(() => {
    if (projectId && storeProjectId !== projectId && !loadError) {
      loadProject(projectId);
    }
  }, [projectId, storeProjectId, loadProject, loadError]);

  // Fecha a gaveta ao mudar de página.
  useEffect(() => setNavOpen(false), [location.pathname]);

  const firstName = (user?.nome || user?.email || 'Conta').split(' ')[0];
  const pathname = location.pathname.replace(/\/$/, '');
  const onProjects = pathname === routes.projetos();

  return (
    <div className="app panel-theme shell">
      <ToastProvider>
        <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>

        <aside className="shell__nav">
          <Link to={routes.projetos()} className="brand" aria-label="gcanvas, ir para Projetos">
            <img className="dashboard-brand" src="/img/lotransp1.png" alt="" width={2172} height={724} />
          </Link>
          <AppNav projectId={projectId} />
        </aside>

        <div className="shell__main">
          <header className="topbar">
            <button type="button" className="icon-btn topbar__menu" onClick={() => setNavOpen(true)} aria-label="Abrir navegação">
              <MenuIcon size={24} aria-hidden="true" />
            </button>
            {projectId ? (
              <ProjectSwitcher projectId={projectId} />
            ) : (
              <div className="topbar__project" />
            )}
            <div className="topbar__end">
              {projectId && <SaveIndicator />}
              <Menu label={firstName} ariaLabel={`Conta de ${firstName}`} end>
                {(close) => (
                  <>
                    <li className="menu__note">{user?.email}</li>
                    <li className="menu__sep" role="separator" />
                    <li>
                      <Link to={routes.configuracoes()} className="menu__item" onClick={close}>
                        <Settings size={16} aria-hidden="true" /> Ajustes
                      </Link>
                    </li>
                    <li>
                      <button type="button" className="menu__item" onClick={handleLogout}>
                        <LogOut size={16} aria-hidden="true" /> Sair da conta
                      </button>
                    </li>
                  </>
                )}
              </Menu>
            </div>
          </header>

          <main id="conteudo" className={onProjects ? 'shell__content shell__content--projects' : 'shell__content'} tabIndex={-1}>
            <GlossarioProvider>
 nick
              <Suspense fallback={<p role="status" className="muted"><LatticeLoader size={20} label="" /> Carregando página…</p>}>
                <Outlet />
              </Suspense>

              <Outlet />
 main
            </GlossarioProvider>
          </main>
        </div>

        <Drawer open={navOpen} onClose={() => setNavOpen(false)} title="Navegação" side="left">
          <AppNav projectId={projectId} onNavigate={() => setNavOpen(false)} />
        </Drawer>
      </ToastProvider>
    </div>
  );
}
