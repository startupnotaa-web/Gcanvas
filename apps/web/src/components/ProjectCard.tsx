import { Link } from 'react-router-dom';
import { routes } from '../lib/routes';
import { TOTAL_MODULES } from '../lib/journey';
import { estagioLabel, formatDate } from '../lib/labels';
import { ProgressBar } from './ProgressHex';

export interface ProjectSummary {
  id: string;
  user_id?: string;
  can_delete?: boolean;
  nome: string;
  setor?: string | null;
  estagio?: string | null;
  objetivo?: string | null;
  updated_at: string;
  modules?: { modulo: string; pct_completo: number }[];
}

/** Cartão de projeto: nome (Syne 800), setor e estágio, objetivo e quantos módulos já foram concluídos. */
export function ProjectCard({ project, cover }: { project: ProjectSummary; cover?: React.ReactNode }) {
  const done = (project.modules ?? []).filter((m) => m.pct_completo >= 100).length;
  return (
    <Link to={routes.projeto(project.id)} className="card card--link project-card">
      {cover}
      <h2 className="project-card__name">{project.nome}</h2>
      <p className="project-card__meta">
        {project.setor || 'Setor não definido'} · {estagioLabel(project.estagio)}
      </p>
      <p className="project-card__goal clamp-2">{project.objetivo || 'Sem objetivo definido.'}</p>
      <div className="project-card__foot">
        <div className="project-card__progress">
          <span>
            <span className="num">{done}</span> de <span className="num">{TOTAL_MODULES}</span> módulos concluídos
          </span>
          <ProgressBar value={(done / TOTAL_MODULES) * 100} label={`${project.nome}: ${done} de ${TOTAL_MODULES} módulos concluídos`} />
        </div>
        <span>
          Atualizado em <span className="num">{formatDate(project.updated_at)}</span>
        </span>
      </div>
    </Link>
  );
}
