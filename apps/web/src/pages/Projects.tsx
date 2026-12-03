import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { Ellipsis, MessageCircle, Plus, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { routes } from '../lib/routes';
import { ESTAGIOS, SETORES } from '../lib/labels';
import { useAuthStore } from '../store/authStore';
import { Button, buttonClass } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { FormField } from '../components/FormField';
import { InitialMentor } from '../components/InitialMentor';
import { LatticeLoader } from '../components/LatticeLoader';
import { Menu } from '../components/Menu';
import { Notice } from '../components/Notice';
import { PageLayout } from '../components/PageLayout';
import { ProjectCard, type ProjectSummary } from '../components/ProjectCard';
import { ProjectCover } from '../components/ProjectCover';
import { useToast } from '../components/Toast';

/** Todos os projetos, com busca, filtros por setor e estágio e ordenação. */
export function Projects() {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [allProjects, setAllProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState('');
  const [setor, setSetor] = useState('');
  const [estagio, setEstagio] = useState('');
  const [sort, setSort] = useState('recent');
  const [retry, setRetry] = useState(0);
  const [mentorOpen, setMentorOpen] = useState(false);
  const mentorTrigger = useRef<HTMLButtonElement>(null);
  const [pendingDeletion, setPendingDeletion] = useState<ProjectSummary | null>(null);
  const [deleting, setDeleting] = useState(false);
  const deletionLock = useRef(false);
  const toast = useToast();
  const user = useAuthStore((state) => state.user);
  const firstName = user?.nome.trim().split(/\s+/)[0];
  const hasProjects = allProjects.length > 0;
  const filtered = Boolean(search || setor || estagio);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setFailed(false);
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({ sort });
      if (search) params.set('search', search);
      if (setor) params.set('setor', setor);
      if (estagio) params.set('estagio', estagio);
      api.get<ProjectSummary[]>('/projects', { params, signal: controller.signal })
        .then(({ data }) => {
          if (controller.signal.aborted) return;
          setProjects(data);
          if (!filtered) setAllProjects(data);
        })
        .catch(() => {
          if (!controller.signal.aborted) setFailed(true);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, search ? 300 : 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [search, setor, estagio, sort, filtered, retry]);

  const clear = () => {
    setSearch('');
    setSetor('');
    setEstagio('');
  };

  const deleteProject = async () => {
    if (!pendingDeletion || deletionLock.current) return;
    const { id, nome } = pendingDeletion;
    deletionLock.current = true;
    setDeleting(true);
    try {
      await api.delete(`/projects/${encodeURIComponent(id)}`);
      setProjects((items) => items.filter((project) => project.id !== id));
      setAllProjects((items) => items.filter((project) => project.id !== id));
      if (allProjects.length === 1) clear();
      setPendingDeletion(null);
      toast.show({ kind: 'removed', text: `Projeto “${nome}” excluído.` });
    } catch (error) {
      toast.show({
        kind: 'error',
        text: isAxiosError(error) && error.response?.status === 403
          ? 'Você não tem permissão para excluir este projeto.'
          : 'Não foi possível excluir o projeto. Tente novamente.',
      });
    } finally {
      deletionLock.current = false;
      setDeleting(false);
    }
  };

  const create = (
    <Link to={routes.novoProjeto()} className={buttonClass('primary')}>
      <Plus size={18} aria-hidden="true" /> Criar projeto
    </Link>
  );

  return (
    <PageLayout
      title={firstName ? `Olá, ${firstName}!` : 'Projetos'}
      lede="Continue de onde parou ou inicie um novo projeto."
      actions={hasProjects ? create : undefined}
      meta={(
        <div className="projects-mentor">
          <MessageCircle size={17} aria-hidden="true" />
          <button type="button" ref={mentorTrigger} aria-haspopup="dialog" aria-expanded={mentorOpen}
            aria-controls={mentorOpen ? 'mentor-inicial' : undefined}
            onClick={() => setMentorOpen((open) => !open)}>Consultar o Mentor IA</button>
        </div>
      )}
    >
      <InitialMentor open={mentorOpen} onClose={() => {
        setMentorOpen(false);
        mentorTrigger.current?.focus();
      }} />
      {hasProjects && (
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
      )}

      {loading && (
        <p role="status" className="muted dashboard-status">
          <LatticeLoader size={20} label="" /> Carregando projetos…
        </p>
      )}
      {failed && (
        <Notice title="Não foi possível carregar os projetos." action={<Button onClick={() => setRetry(retry + 1)}>Tentar de novo</Button>}>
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
            cover={<ProjectCover />}
            description="Crie seu primeiro projeto para estruturar a ideia e definir os próximos passos com o Mentor IA."
            action={create}
          />
        )
      )}
      {!loading && !failed && projects.length > 0 && (
        <>
          <p className="muted results-line" role="status">
            <span className="num">{projects.length}</span> {projects.length === 1 ? 'projeto' : 'projetos'}
          </p>
          <ul className="cards-grid">
            {projects.map((p) => (
              <li key={p.id} className="projects-card-item">
                <ProjectCard project={p} cover={<ProjectCover />} />
                {(p.can_delete ?? (Boolean(user?.id) && p.user_id === user?.id)) && (
                  <div className="projects-card-actions">
                    <Menu
                      end
                      iconOnly
                      label={<Ellipsis size={28} strokeWidth={2.75} aria-hidden="true" />}
                      ariaLabel={`Ações de ${p.nome}`}
                      triggerClassName="projects-card-trigger"
                    >
                      {(close) => (
                        <li>
                          <button type="button" className="menu__item projects-card-delete" onClick={(event) => {
                            event.currentTarget.closest('.menu')?.querySelector('button')?.focus();
                            close();
                            setPendingDeletion(p);
                          }}>
                            <Trash2 size={16} aria-hidden="true" /> Excluir projeto
                          </button>
                        </li>
                      )}
                    </Menu>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      <ConfirmDialog
        open={Boolean(pendingDeletion)}
        title={`Excluir “${pendingDeletion?.nome ?? ''}”?`}
        text="O projeto será removido da lista e ficará indisponível para você e para a equipe."
        confirmLabel={deleting ? 'Excluindo…' : 'Excluir projeto'}
        cancelLabel="Manter projeto"
        danger
        busy={deleting}
        onConfirm={() => void deleteProject()}
        onCancel={() => {
          if (!deletionLock.current) setPendingDeletion(null);
        }}
      />
    </PageLayout>
  );
}
