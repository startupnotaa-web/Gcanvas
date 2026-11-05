import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { api } from '../lib/api';
import { routes } from '../lib/routes';
import { ESTAGIOS, SETORES } from '../lib/labels';
import { Button, buttonClass } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { FormField } from '../components/FormField';
import { HexLoader } from '../components/HexLoader';
import { Notice } from '../components/Notice';
import { PageLayout } from '../components/PageLayout';
import { ProjectCard, type ProjectSummary } from '../components/ProjectCard';

/** Todos os projetos, com busca, filtros por setor e estágio e ordenação. */
export function Projects() {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState('');
  const [setor, setSetor] = useState('');
  const [estagio, setEstagio] = useState('');
  const [sort, setSort] = useState('recent');
  const firstRun = useRef(true);

  const fetchProjects = () => {
    setLoading(true);
    setFailed(false);
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (setor) params.append('setor', setor);
    if (estagio) params.append('estagio', estagio);
    if (sort) params.append('sort', sort);

    api
      .get(`/projects?${params.toString()}`)
      .then((res) => setProjects(res.data))
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  };

  // A busca espera 300 ms depois da última tecla para não chamar a API a cada letra.
  useEffect(() => {
    const t = setTimeout(fetchProjects, firstRun.current ? 0 : 300);
    firstRun.current = false;
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, setor, estagio, sort]);

  const filtered = !!(search || setor || estagio);
  const clear = () => {
    setSearch('');
    setSetor('');
    setEstagio('');
  };

  return (
    <PageLayout
      title="Projetos"
      actions={
        <Link to={routes.novoProjeto()} className={buttonClass('primary')}>
          <Plus size={18} aria-hidden="true" /> Criar projeto
        </Link>
      }
    >
      <form className="filters" role="search" aria-label="Filtrar projetos" onSubmit={(e) => e.preventDefault()}>
        <FormField label="Buscar pelo nome">
          {(a) => <input {...a} type="search" value={search} onChange={(e) => setSearch(e.target.value)} />}
        </FormField>
        <FormField label="Setor">
          {(a) => (
            <select {...a} value={setor} onChange={(e) => setSetor(e.target.value)}>
              <option value="">Todos</option>
              {SETORES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          )}
        </FormField>
        <FormField label="Estágio">
          {(a) => (
            <select {...a} value={estagio} onChange={(e) => setEstagio(e.target.value)}>
              <option value="">Todos</option>
              {ESTAGIOS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          )}
        </FormField>
        <FormField label="Ordenar por">
          {(a) => (
            <select {...a} value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="recent">Mais recentes</option>
              <option value="maturidade">Mais avançados</option>
              <option value="alfabetica">Ordem alfabética</option>
            </select>
          )}
        </FormField>
      </form>

      {loading && (
        <p role="status" className="muted">
          <HexLoader size={20} label="Carregando projetos…" /> Carregando projetos…
        </p>
      )}
      {failed && (
        <Notice title="Não foi possível carregar os projetos." action={<Button onClick={fetchProjects}>Tentar de novo</Button>}>
          A conexão pode ter caído. Seus projetos continuam salvos.
        </Notice>
      )}
      {!loading && !failed && projects.length === 0 && (
        filtered ? (
          <EmptyState
            title="Nenhum projeto com esses filtros"
            description="Nenhum dos seus projetos bate com a busca. Limpe os filtros para ver todos."
            action={<Button onClick={clear}>Limpar filtros</Button>}
          />
        ) : (
          <EmptyState
            title="Nenhum projeto ainda"
            description="Crie o primeiro e comece pelo quadro do projeto."
            action={<Link to={routes.novoProjeto()} className={buttonClass('primary')}>Criar projeto</Link>}
          />
        )
      )}
      {!loading && projects.length > 0 && (
        <>
          <p className="muted results-line" role="status">
            <span className="num">{projects.length}</span> {projects.length === 1 ? 'projeto' : 'projetos'}
          </p>
          <ul className="cards-grid">
            {projects.map((p) => (
              <li key={p.id}>
                <ProjectCard project={p} />
              </li>
            ))}
          </ul>
        </>
      )}
    </PageLayout>
  );
}
