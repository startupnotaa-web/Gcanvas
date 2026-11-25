import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Check, MessageCircleQuestion, MessageSquare, Sparkles } from 'lucide-react';
import { Badge } from './Badge';
import { Button, buttonClass } from './Button';
import { Drawer } from './Drawer';
import { HexLoader } from './HexLoader';
import { ProgressBar } from './ProgressHex';
import { ModuleNav } from './ModuleNav';
import { TrailPanel } from './TrailPanel';
import { CommentsDrawer } from './CommentsDrawer';
import { AprofundarPanel } from './AprofundarPanel';
import { ModuleFocusContext, type FieldInfo, type FocusedField, type ModuleFocusActions } from './moduleFocus';
import { useToast } from './Toast';
import { useProjectStore } from '../store/useProjectStore';
import { Notice } from './Notice';
import { findItem, markCompleted, neighbours, stepOf, type JourneyItem } from '../lib/journey';
import { routes } from '../lib/routes';

interface ModuleLayoutProps {
  projectId: string;
  moduleId: string;
  /** Usado só se o módulo não estiver na jornada; o nome oficial vem de lib/journey.ts. */
  moduleName: string;
  /** Legado do tema escuro; não é mais usado. */
  icon?: string;
  /** Legado do tema escuro; não é mais usado. */
  color?: string;
  framework: string;
  bannerText: string;
  /** Ação de IA do módulo como um todo (hoje é demonstração em todos os módulos que a usam). */
  onSocraticGlobal?: () => void;
  globalActionLabel?: string;
  /** Substitui "x de N campos preenchidos" quando o total do módulo não é o número de campos desenhados (ex.: PMF tem 3 blocos). */
  progressText?: React.ReactNode;
  /** Legado: anterior/próximo vêm da jornada. Só valem se o módulo não estiver nela. */
  prevModule?: { id: string; name: string };
  nextModule?: { id: string; name: string };
  basePath?: string;
  children: React.ReactNode;
}

const asItem = (m: { id: string; name: string } | undefined, basePath: string): JourneyItem | undefined =>
  m && {
    id: m.id,
    name: m.name,
    kind: 'module',
    to: (p) => (basePath === 'pn' ? routes.pn(p, m.id) : routes.canvas(p, m.id)),
  };

/**
 * Página de módulo: uma pergunta por campo, à esquerda; o painel Aprofundar, à direita,
 * acompanha o campo em foco (no celular vira um botão que abre uma gaveta).
 */
/** Módulos que são blocos do quadro do projeto: o cabeçalho usa a cor do bloco (tokens-app.css). */
const BOARD_TINTS = new Set(['ideacao', 'canvas', 'ideario', 'swot', 'inovacao', 'gerenciais', 'kpi']);

export function ModuleLayout({
  projectId,
  moduleId,
  moduleName,
  framework,
  bannerText,
  onSocraticGlobal,
  globalActionLabel = 'Gerar com IA',
  progressText,
  prevModule,
  nextModule,
  basePath = 'canvas',
  children,
}: ModuleLayoutProps) {
  const toast = useToast();
  const [trailOpen, setTrailOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [focused, setFocused] = useState<FocusedField | null>(null);
  const [fields, setFields] = useState<Record<string, FieldInfo>>({});
  const [justDone, setJustDone] = useState(false);

  const store = useProjectStore();
  const pct = store.modules[moduleId]?.pct_completo || 0;
  const storeProjectId = store.projectId;
  const loadProject = store.loadProject;
  const loadError = store.loadError;
  const loaded = storeProjectId === projectId;

  const item = findItem(moduleId);
  const step = stepOf(moduleId);
  const nb = neighbours(moduleId);
  const name = item?.name ?? moduleName;
  const prev = item ? nb.prev : asItem(prevModule, basePath);
  const next = item ? nb.next : asItem(nextModule, basePath);

  useEffect(() => {
    if (projectId && storeProjectId !== projectId && !loadError) loadProject(projectId);
  }, [projectId, storeProjectId, loadProject, loadError]);

  const actions = useMemo<ModuleFocusActions>(
    () => ({
      focusField: setFocused,
      registerField: (id, info) =>
        setFields((p) => (p[id]?.label === info.label && p[id]?.filled === info.filled ? p : { ...p, [id]: info })),
      unregisterField: (id) =>
        setFields((p) => {
          if (!(id in p)) return p;
          const rest = { ...p };
          delete rest[id];
          return rest;
        }),
    }),
    [],
  );

  // Detecta a passada de <100% para 100% nesta sessão: aviso, selo e preenchimento do quadro.
  const prevPct = useRef<number | null>(null);
  useEffect(() => {
    prevPct.current = null;
  }, [moduleId]);
  useEffect(() => {
    if (!loaded) return;
    if (prevPct.current === null) {
      prevPct.current = pct;
      return;
    }
    if (prevPct.current < 100 && pct >= 100) {
      markCompleted(projectId, moduleId);
      setJustDone(true);
      toast.show({ kind: 'ok', text: `Módulo concluído: ${name}. A caixa do quadro foi preenchida.` });
    }
    prevPct.current = pct;
  }, [pct, loaded, projectId, moduleId, name, toast]);

  if (loadError) {
    return (
      <div className="notice notice--error" role="alert">
        <div className="notice__body">
          <p className="notice__title">Não foi possível carregar o projeto.</p>
          <p>A conexão pode ter caído, ou o projeto não existe mais. Tente de novo.</p>
        </div>
        <Button onClick={() => loadProject(projectId)}>Tentar de novo</Button>
      </div>
    );
  }

  if (!loaded) {
    return (
      <p role="status" className="muted">
        <HexLoader size={20} label="Carregando o módulo…" /> Carregando o módulo…
      </p>
    );
  }

  const total = Object.keys(fields).length;
  const filled = Object.values(fields).filter((f) => f.filled).length;
  const done = pct >= 100;

  return (
    <ModuleFocusContext.Provider value={actions}>
      <div className="module">
        <div className="module__main">
          <header className="module__head" data-stage={step?.number} data-tint={BOARD_TINTS.has(moduleId) ? moduleId : undefined}>
            {step && (
              <p className="module__crumb">
                <Link to={routes.projeto(projectId)}>Quadro do projeto</Link>
                <span aria-hidden="true">/</span>
                <span>
                  Etapa <span className="num">{step.number}</span> de <span className="num">5</span>: {step.name}
                </span>
              </p>
            )}
            <div className="module__titlerow">
              <div className="module__title">
                <h1>{name}</h1>
                {done && (
                  <span className={`seal ${justDone ? 'seal--pop' : ''}`} role="img" aria-label="Módulo concluído">
                    <Check size={16} aria-hidden="true" />
                  </span>
                )}
              </div>
              <div className="module__tools">
                <Button size="sm" onClick={() => setTrailOpen(true)}>
                  <BookOpen size={16} aria-hidden="true" /> Ver trilha
                </Button>
                <Button size="sm" onClick={() => setCommentsOpen(true)}>
                  <MessageSquare size={16} aria-hidden="true" /> Comentários
                </Button>
                {/* Link (navega), com cara de botão secundário: o Mentor abre já sabendo o módulo. */}
                <Link to={routes.mentor(projectId, moduleId)} className={buttonClass('secondary', 'sm')}>
                  <MessageCircleQuestion size={16} aria-hidden="true" /> Conversar com o Mentor
                </Link>
                <Button size="sm" className="module__ai-open" onClick={() => setAiOpen(true)}>
                  <Sparkles size={16} aria-hidden="true" /> Aprofundar
                </Button>
              </div>
            </div>
            <div className="module__progress">
              <p>
                {progressText ? (
                  progressText
                ) : total > 0 ? (
                  <>
                    <span className="num">{filled}</span> de <span className="num">{total}</span> campos preenchidos
                  </>
                ) : (
                  <>
                    <span className="num">{pct}%</span> preenchido
                  </>
                )}
              </p>
              <ProgressBar value={pct} label={`${name}: ${pct}% preenchido`} />
            </div>
            <p className="module__intro">
              {bannerText}
              <span className="module__framework">Método: {framework}</span>
            </p>
            {onSocraticGlobal && (
              <div className="module__tools">
                <Button onClick={onSocraticGlobal}>
                  <Sparkles size={16} aria-hidden="true" /> {globalActionLabel}
                </Button>
                <Badge variant="demo" title="O texto gerado é um exemplo fixo, não uma análise do seu projeto.">Demonstração</Badge>
              </div>
            )}
          </header>

          {store.somenteLeitura && (
            <Notice kind="info" title={store.meuPapel === 'MENTOR' ? 'Você está vendo este projeto como mentor.' : 'Você tem acesso só de leitura a este projeto.'}>
              Pode ler tudo e comentar, mas não alterar as respostas. {store.meuPapel === 'MENTOR' && 'As notas dos cinco eixos ficam no Painel da turma.'}
            </Notice>
          )}
          <fieldset className="module__fields-wrap" disabled={store.somenteLeitura}>
            <legend className="sr-only">{name}</legend>
            <div className="module__fields">{children}</div>
          </fieldset>

          <ModuleNav projectId={projectId} prev={prev} next={next} />
        </div>

        <aside className="module__aside" aria-label="Aprofundar">
          <AprofundarPanel projectId={projectId} moduleId={moduleId} focused={focused} />
        </aside>
      </div>

      <Drawer open={aiOpen} onClose={() => setAiOpen(false)} title="Aprofundar" ai>
        <AprofundarPanel projectId={projectId} moduleId={moduleId} focused={focused} inDrawer />
      </Drawer>
      <TrailPanel moduloId={moduleId} isOpen={trailOpen} onClose={() => setTrailOpen(false)} />
      <CommentsDrawer
        projectId={projectId}
        isOpen={commentsOpen}
        onClose={() => setCommentsOpen(false)}
        currentModule={moduleId}
        currentModuleName={name}
      />
    </ModuleFocusContext.Provider>
  );
}
