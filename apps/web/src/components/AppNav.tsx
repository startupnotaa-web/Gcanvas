import { Link, useLocation } from 'react-router-dom';
import { LayoutGrid, FolderKanban, Settings, Search, Users, Target, Download, FlaskConical, GraduationCap, MessageCircle, BookOpen } from 'lucide-react';
import { routes } from '../lib/routes';
import { SECONDARY, useJourney, type StepProgress } from '../lib/journey';
import { STATUS_LABEL } from '../lib/status';
import { StatusMark } from './StatusMark';

const SECONDARY_ICON = { mentor: MessageCircle, hipoteses: FlaskConical, mercado: Search, equipe: Users, investidores: Target, exportar: Download } as const;

interface AppNavProps {
  projectId?: string;
  /** Chamado ao escolher um destino (fecha a gaveta no celular). */
  onNavigate?: () => void;
}

/** Rota de entrada de uma etapa: o primeiro item incompleto, ou o primeiro item. */
function entryOf(step: StepProgress, projectId: string) {
  const pending = step.items.find((i) => i.kind === 'module' && (i.pct ?? 0) < 100) ?? step.items[0];
  return pending.to(projectId);
}

/**
 * Navegação do painel. Dentro de um projeto, a jornada numerada (é uma sequência) mostra o progresso
 * de cada etapa; ferramentas, projetos e ajustes ficam em grupos separados.
 */
export function AppNav({ projectId, onNavigate }: AppNavProps) {
  const { pathname } = useLocation();
  const steps = useJourney(projectId);

  const here = (path: string) => pathname === path || pathname.startsWith(`${path}/`);
  const onProjects = pathname === routes.dashboard() || here(routes.projetos());

  const projectLinks = projectId ? (
    <>
      <ul className="nav__group">
        <li>
          <Link
            to={routes.projeto(projectId)}
            className="nav__item"
            aria-current={pathname === routes.projeto(projectId) ? 'page' : undefined}
            onClick={onNavigate}
          >
            <LayoutGrid size={20} aria-hidden="true" />
            <span className="nav__label">Quadro do projeto</span>
          </Link>
        </li>
      </ul>

      <hr className="nav__sep" />
      <p className="nav__heading" id="nav-jornada">Jornada</p>
      <ol className="nav__group" aria-labelledby="nav-jornada">
        {steps.map((step) => {
          const active = step.items.some((i) => here(i.to(projectId)));
          return (
            <li key={step.id} data-stage={step.number}>
              <Link
                to={entryOf(step, projectId)}
                className="nav__item"
                aria-current={active ? 'true' : undefined}
                onClick={onNavigate}
              >
                <StatusMark status={step.status} number={step.number} />
                <span className="nav__label nav__label--stack">
                  <span>
                    <span className="sr-only">Etapa {step.number}: </span>
                    {step.name}
                  </span>
                  {step.total > 0 && (
                    <span className="nav__count">
                      <span className="num">{step.done}</span> de <span className="num">{step.total}</span> módulos concluídos
                    </span>
                  )}
                </span>
                <span className="sr-only">, {STATUS_LABEL[step.status].toLowerCase()}</span>
              </Link>
              {active && step.items.length > 1 && (
                <ul className="nav__sub">
                  {step.items.map((item) => (
                    <li key={item.id}>
                      <Link
                        to={item.to(projectId)}
                        className="nav__subitem"
                        aria-current={here(item.to(projectId)) ? 'page' : undefined}
                        onClick={onNavigate}
                      >
                        <span className="nav__label">{item.name}</span>
                        {item.pct !== null && <span className="nav__pct">{item.pct}%</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>

      <hr className="nav__sep" />
      <ul className="nav__group">
        {SECONDARY.map((s) => {
          const Icon = SECONDARY_ICON[s.id];
          const to = s.to(projectId);
          return (
            <li key={s.id}>
              <Link to={to} className="nav__item" aria-current={here(to) ? 'page' : undefined} onClick={onNavigate}>
                <Icon size={20} aria-hidden="true" />
                <span className="nav__label">{s.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <hr className="nav__sep" />
    </>
  ) : null;

  return (
    <nav className="nav" aria-label="Principal">
      {projectLinks}
      <ul className="nav__group">
        <li>
          <Link to={routes.projetos()} className="nav__item" aria-current={onProjects ? 'page' : undefined} onClick={onNavigate}>
            <FolderKanban size={20} aria-hidden="true" />
            <span className="nav__label">Projetos</span>
          </Link>
        </li>
        <li>
          <Link to={routes.incubacao()} className="nav__item" aria-current={here(routes.incubacao()) ? 'page' : undefined} onClick={onNavigate}>
            <GraduationCap size={20} aria-hidden="true" />
            <span className="nav__label">Incubação</span>
          </Link>
        </li>
        <li>
          <Link to="/app/glossario" className="nav__item" aria-current={here('/app/glossario') ? 'page' : undefined} onClick={onNavigate}>
            <BookOpen size={20} aria-hidden="true" />
            <span className="nav__label">Glossário</span>
          </Link>
        </li>
        <li>
          <Link
            to={routes.configuracoes()}
            className="nav__item"
            aria-current={here('/app/configuracoes') ? 'page' : undefined}
            onClick={onNavigate}
          >
            <Settings size={20} aria-hidden="true" />
            <span className="nav__label">Ajustes</span>
          </Link>
        </li>
      </ul>
    </nav>
  );
}

