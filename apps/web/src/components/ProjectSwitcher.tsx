import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { routes } from '../lib/routes';
import { useProjectStore } from '../store/useProjectStore';
import { Menu } from './Menu';

interface ProjectLite {
  id: string;
  nome: string;
}

/** "Projeto: Marmitas RU ▾": nome do projeto em Syne 800 e lista para trocar de projeto. */
export function ProjectSwitcher({ projectId }: { projectId: string }) {
  const name = useProjectStore((s) => s.projectName);
  const [projects, setProjects] = useState<ProjectLite[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  async function loadProjects() {
    if (projects !== null || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setLoadFailed(false);
    try {
      const { data } = await api.get<ProjectLite[]>('/projects', { signal: controller.signal });
      if (!controller.signal.aborted) setProjects(data);
    } catch {
      if (!controller.signal.aborted) setLoadFailed(true);
    } finally {
      request.current = null;
    }
  }

  return (
    <div className="topbar__project">
      <span className="topbar__kicker">Projeto:</span>
      <Menu label={name ?? 'Carregando…'} ariaLabel={`Projeto atual: ${name ?? 'carregando'}. Trocar de projeto`} onOpen={loadProjects}>
        {(close) => (
          <>
            {(projects ?? []).map((p) => (
              <li key={p.id}>
                <Link
                  to={routes.projeto(p.id)}
                  className="menu__item"
                  aria-current={p.id === projectId ? 'true' : undefined}
                  onClick={close}
                >
                  {p.nome}
                </Link>
              </li>
            ))}
            {projects === null && (
              <li className="menu__note" role="status">{loadFailed ? 'Feche e reabra o menu para tentar de novo.' : 'Carregando projetos…'}</li>
            )}
            <li className="menu__sep" role="separator" />
            <li>
              <Link to={routes.projetos()} className="menu__item" onClick={close}>Ver todos os projetos</Link>
            </li>
            <li>
              <Link to={routes.novoProjeto()} className="menu__item" onClick={close}>Criar projeto</Link>
            </li>
          </>
        )}
      </Menu>
    </div>
  );
}
