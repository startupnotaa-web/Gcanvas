import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { api } from '../lib/api';
import { routes } from '../lib/routes';
import { useAuthStore } from '../store/authStore';
import { buttonClass, Button } from '../components/Button';
import { HexLoader } from '../components/HexLoader';
import { EmptyState } from '../components/EmptyState';
import { Notice } from '../components/Notice';
import { PageLayout } from '../components/PageLayout';
import { ProjectCard, type ProjectSummary } from '../components/ProjectCard';

const RECENT = 6;

/** Início: os projetos mais recentes. A lista completa, com filtros, fica em Projetos. */
export function Dashboard() {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const nome = useAuthStore((s) => s.user?.nome);

  const load = () => {
    setLoading(true);
    setFailed(false);
    api
      .get('/projects')
      .then((res) => setProjects(res.data))
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const create = (
    <Link to={routes.novoProjeto()} className={buttonClass('primary')}>
      <Plus size={18} aria-hidden="true" /> Criar projeto
    </Link>
  );

  return (
    <PageLayout
      title={nome ? `Olá, ${nome.split(' ')[0]}` : 'Seus projetos'}
      lede="Continue de onde parou ou comece um projeto novo."
      actions={projects.length > 0 ? create : undefined}
    >
      {loading && (
        <p role="status" className="muted">
          <HexLoader size={20} label="Carregando seus projetos…" /> Carregando seus projetos…
        </p>
      )}
      {failed && (
        <Notice title="Não foi possível carregar seus projetos." action={<Button onClick={load}>Tentar de novo</Button>}>
          A conexão pode ter caído. Seus projetos continuam salvos.
        </Notice>
      )}
      {!loading && !failed && projects.length === 0 && (
        <EmptyState
          title="Nenhum projeto ainda"
          description="Crie o primeiro e comece pelo quadro do projeto."
          action={create}
        />
      )}
      {!loading && projects.length > 0 && (
        <div className="stack">
          <h2>Projetos recentes</h2>
          <ul className="cards-grid">
            {projects.slice(0, RECENT).map((p) => (
              <li key={p.id}>
                <ProjectCard project={p} />
              </li>
            ))}
          </ul>
          {projects.length > RECENT && (
            <p>
              <Link to={routes.projetos()}>Ver todos os <span className="num">{projects.length}</span> projetos</Link>
            </p>
          )}
        </div>
      )}
    </PageLayout>
  );
}
