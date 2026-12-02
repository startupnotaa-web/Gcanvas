import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useProjectStore } from '../store/useProjectStore';
import { consumeCompleted, nextItem, useJourney, type ItemProgress, type StepProgress } from '../lib/journey';
import { ProjectBoard } from '../components/ProjectBoard';
import { StatusMark } from '../components/StatusMark';
import { ProgressBar } from '../components/ProgressHex';
import { Button, buttonClass } from '../components/Button';
import { LatticeLoader } from '../components/LatticeLoader';
import { STATUS_LABEL } from '../components/Badge';
import { EstagioStartup } from '../components/EstagioStartup';
import { EixosCerne } from '../components/EixosCerne';
import { ProjetoConfig } from '../components/ProjetoConfig';

function StepHeading({ step, id }: { step: StepProgress; id: string }) {
  return (
    <h2 className="step-list__title" id={id} data-stage={step.number}>
      <StatusMark status={step.status} number={step.number} />
      <span>{step.name}</span>
      <span className="sr-only">: {STATUS_LABEL[step.status].toLowerCase()}</span>
    </h2>
  );
}

function ItemRow({ item, projectId, stage }: { item: ItemProgress; projectId: string; stage: number }) {
  return (
    <li>
      <Link to={item.to(projectId)} className="module-row module-row--compact" data-stage={stage}>
        <span className="module-row__text">
          <span className="module-row__name">{item.name}</span>
        </span>
        {item.pct !== null && <span className="nav__pct">{item.pct}%</span>}
        {item.pct !== null && (
          <span className="module-row__bar"><ProgressBar value={item.pct} label={`${item.name}: ${item.pct}%`} /></span>
        )}
      </Link>
    </li>
  );
}

/** Página inicial do projeto: o quadro do projeto, o próximo passo e as etapas seguintes. */
export function ProjectHome() {
  const { id } = useParams<{ id: string }>();
  const projectId = id!;
  const store = useProjectStore();
  const steps = useJourney(projectId);
  const [playing, setPlaying] = useState<string[]>([]);

  const loaded = store.projectId === projectId;

  useEffect(() => {
    if (projectId && store.projectId !== projectId && !store.loadError) store.loadProject(projectId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, store.projectId, store.loadError]);

  // Módulos concluídos nesta sessão: o quadro preenche a caixa deles uma vez.
  useEffect(() => {
    if (!loaded) return;
    // consumeCompleted lê e limpa; no StrictMode (dev) o efeito roda duas vezes e a 2ª leitura vem vazia,
    // então só atualiza quando há algo para tocar.
    const done = consumeCompleted(projectId);
    if (done.length > 0) setPlaying(done);
  }, [loaded, projectId]);

  if (store.loadError) {
    return (
      <div className="notice notice--error" role="alert">
        <div className="notice__body">
          <p className="notice__title">Não foi possível carregar o projeto.</p>
          <p>A conexão pode ter caído, ou o projeto não existe mais. Tente de novo.</p>
        </div>
        <Button onClick={() => store.loadProject(projectId)}>Tentar de novo</Button>
      </div>
    );
  }
  if (!loaded) {
    return (
      <p role="status" className="muted">
        <LatticeLoader size={20} label="Carregando o projeto…" /> Carregando o projeto…
      </p>
    );
  }

  const progress = Object.fromEntries(Object.entries(store.modules).map(([k, v]) => [k, v.pct_completo]));
  const next = nextItem(steps);
  const plan = steps.find((s) => s.id === 'planejamento');
  const others = steps.filter((s) => s.id === 'validacao' || s.id === 'pitch');

  const nextLabel = !next
    ? null
    : next.item.kind === 'page'
      ? next.item.id === 'diagnostico'
        ? 'Gerar diagnóstico'
        : next.item.id === 'pitch'
          ? 'Gerar pitch'
          : `Abrir ${next.item.name}`
      : next.started
        ? `Continuar em ${next.item.name}`
        : `Começar por ${next.item.name}`;

  return (
    <>
      <div className="page-head">
        <div className="page-head__text">
          <h1>{store.projectName}</h1>
          <p className="page-head__lede">
            Este é o quadro do projeto: a síntese inicial do negócio, em sete etapas. Cada caixa é um módulo: clique para abrir e preencher. Depois, os capítulos do Planejamento aprofundam cada parte.
          </p>
        </div>
      </div>

      <EstagioStartup projectId={projectId} />

      <div className="project-grid">
        {next && nextLabel && (
          <section className="next-step project-grid__next" aria-labelledby="proximo-passo">
            <h2 className="next-step__title" id="proximo-passo">Próximo passo</h2>
            <p className="next-step__text">
              {next.item.kind === 'page'
                ? 'Todos os módulos estão concluídos. Falta esta etapa da jornada.'
                : next.item.pct
                  ? `${next.item.name} é o primeiro módulo incompleto na ordem da jornada, com ${next.item.pct}% preenchido.`
                  : next.started
                    ? `${next.item.name} é o primeiro módulo ainda não iniciado na ordem da jornada.`
                    : 'Você ainda não preencheu nenhum módulo. A jornada começa pela ideia do projeto.'}
            </p>
            <Link to={next.item.to(projectId)} className={buttonClass('primary')}>
              {nextLabel} <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </section>
        )}

        <div className="project-grid__board">
          <ProjectBoard projectId={projectId} progress={progress} playing={playing} />
        </div>

        {plan && (
          <section className="project-grid__plan" aria-labelledby="etapa-planejamento">
            <StepHeading step={plan} id="etapa-planejamento" />
            <ul className="step-list__rows step-list__rows--cols">
              {plan.items.map((item) => (
                <ItemRow key={item.id} item={item} projectId={projectId} stage={plan.number} />
              ))}
            </ul>
          </section>
        )}

        <div className="project-grid__other">
          {others.map((step) => (
            <section key={step.id} aria-labelledby={`etapa-${step.id}`}>
              <StepHeading step={step} id={`etapa-${step.id}`} />
              <ul className="step-list__rows">
                {step.items.map((item) => (
                  <ItemRow key={item.id} item={item} projectId={projectId} stage={step.number} />
                ))}
              </ul>
            </section>
          ))}
          <p className="muted">
            O painel guarda o progresso dos módulos e dos pitches. O diagnóstico é feito na hora e não fica salvo.
          </p>
        </div>
      </div>

      <EixosCerne />
      <ProjetoConfig key={projectId} projectId={projectId} />
    </>
  );
}
