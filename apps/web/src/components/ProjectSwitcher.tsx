import { useEffect, useState } from 'react';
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

  useEffect(() => {
    let alive = true;
    api
      .get('/projects')
      .then((res) => alive && setProjects(res.data))
      .catch(() => alive && setProjects([]));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="topbar__project">
      <span className="topbar__kicker">Projeto:</span>
      <Menu label={name ?? 'Carregando…'} ariaLabel={`Projeto atual: ${name ?? 'carregando'}. Trocar de projeto`}>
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
            {projects === null && <li className="menu__note">Carregando projetos…</li>}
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
