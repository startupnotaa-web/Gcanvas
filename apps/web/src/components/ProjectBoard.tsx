import { Link } from 'react-router-dom';
import { BOARD_H, BOARD_W, BOX_CHAMFER, boxes, crossLines, frames, strips, type Box } from '../pages/landing/boardData';
import { routes } from '../lib/routes';
import { STATUS_LABEL, statusFromPct } from './Badge';
import { StatusMark } from './StatusMark';
import { ProgressBar } from './ProgressHex';
import { findItem, stepOf } from '../lib/journey';

/** Cada moldura do quadro impresso é um módulo do painel. */
const FRAME_MODULE: Record<string, string> = {
  ideacao: 'ideacao',
  ideario: 'ideario',
  avaliacao: 'swot',
  inovacao: 'inovacao',
  acoes: 'gerenciais',
  kpi: 'kpi',
  descricao: 'canvas',
};

const STRIP_H = 38;

const pct = (n: number, d: number) => `${(n / d) * 100}%`;

function boxPath({ x, y, w, h }: Box, c = BOX_CHAMFER) {
  return `M${x + c} ${y}H${x + w}V${y + h - c}L${x + w - c} ${y + h}H${x}V${y + c}Z`;
}

/** Etapa da jornada a que o módulo da moldura pertence (define o tom das caixas). */
const stageOfFrame = (frameId: string | undefined) => stepOf(FRAME_MODULE[frameId ?? ''] ?? '')?.number;

/** Caixa → moldura que a contém. */
const frameOfBox = (b: Box) =>
  frames.find((f) => b.x >= f.x && b.x + b.w <= f.x + f.w && b.y >= f.y && b.y + b.h <= f.y + f.h);

interface ProjectBoardProps {
  projectId: string;
  /** pct_completo por id de módulo. */
  progress: Record<string, number>;
  /** Módulos concluídos nesta sessão: as caixas deles se preenchem em cascata. */
  playing: string[];
}

/**
 * O quadro do projeto como página inicial. Geometria de pages/landing/boardData.ts,
 * sem a animação de montagem. Cada moldura é um módulo: mostra o estado e abre o módulo ao clicar.
 * Estado pela forma: tracejada = vazio · traço contínuo = em andamento · traço escuro + selo = concluído.
 * Em telas estreitas vira uma lista (as caixas ficariam pequenas demais para ler e tocar).
 */
export function ProjectBoard({ projectId, progress, playing }: ProjectBoardProps) {
  /** Módulos na ordem das etapas do quadro (a mesma da jornada). */
  const moduleIds = [...strips].sort((a, b) => a.order - b.order).map((s) => FRAME_MODULE[s.id]);
  const stepNumber = (moduleId: string) => strips.find((s) => FRAME_MODULE[s.id] === moduleId)?.order;

  return (
    <div className="board-wrap">
      <nav className="board" aria-label="Quadro do projeto: módulos">
        <svg className="board__svg" viewBox={`0 0 ${BOARD_W} ${BOARD_H}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <defs>
            {boxes.map((b) => (
              <clipPath id={`bx-${b.id}`} key={b.id}>
                <path d={boxPath(b)} />
              </clipPath>
            ))}
          </defs>
          {frames.map((f) => {
            const st = statusFromPct(progress[FRAME_MODULE[f.id]] ?? 0);
            return (
              <g key={f.id} data-stage={stageOfFrame(f.id)} data-tint={FRAME_MODULE[f.id]}>
                <rect
                  x={f.x}
                  y={f.y}
                  width={f.w}
                  height={f.h}
                  className={`board__frame ${st === 'concluido' ? 'board__frame--done' : st === 'andamento' ? 'board__frame--live' : ''}`}
                />
                <line className="board__edge" x1={f.x} y1={f.y} x2={f.x + f.w} y2={f.y} />
              </g>
            );
          })}
          {strips.map((s) => (
            <rect key={s.id} className="board__strip" x={s.x} y={s.y} width={s.w} height={STRIP_H} />
          ))}
          {crossLines.map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--rule-strong)" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
          ))}
          {boxes.map((b, i) => {
            const f = frameOfBox(b);
            const level = Math.min(100, progress[FRAME_MODULE[f?.id ?? '']] ?? 0) / 100;
            const play = !!f && playing.includes(FRAME_MODULE[f.id]);
            return (
              <g key={b.id} data-stage={stageOfFrame(f?.id)} data-tint={f ? FRAME_MODULE[f.id] : undefined}>
                <path className="board__box" d={boxPath(b)} />
                <g clipPath={`url(#bx-${b.id})`}>
                  <rect
                    className={`board__fill ${play ? 'board__fill--play' : ''}`}
                    x={b.x}
                    y={b.y}
                    width={b.w}
                    height={b.h}
                    style={{ ['--fill' as string]: level, ['--i' as string]: i % 8 }}
                  />
                </g>
                <path d={boxPath(b)} fill="none" stroke="var(--ink-3)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              </g>
            );
          })}
        </svg>

        {frames.map((f) => {
          const moduleId = FRAME_MODULE[f.id];
          const item = findItem(moduleId);
          const value = progress[moduleId] ?? 0;
          const status = statusFromPct(value);
          const strip = strips.find((s) => s.id === f.id)!;
          return (
            <Link
              key={f.id}
              to={routes.canvas(projectId, moduleId)}
              className="board__frame-link"
              style={{ left: pct(f.x, BOARD_W), top: pct(f.y, BOARD_H), width: pct(f.w, BOARD_W), height: pct(f.h, BOARD_H) }}
              aria-label={`Etapa ${strip.order}, ${item?.name ?? strip.title}: ${STATUS_LABEL[status].toLowerCase()}, ${value}%`}
            >
              <span className="board__tint" />
              <span
                className="board__strip-text"
                style={{ top: pct(strip.y - f.y, f.h), height: pct(STRIP_H, f.h) }}
              >
                <span className="board__strip-title">
                  <span className="board__step num" aria-hidden="true">{strip.order}</span>
                  {strip.title}
                </span>
                {status === 'concluido' ? (
                  <span className={`seal ${playing.includes(moduleId) ? 'seal--pop' : ''}`} aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M5 12.5l5 5 9-11" stroke="#fff" strokeWidth="3" strokeLinecap="square" /></svg>
                  </span>
                ) : (
                  status === 'andamento' && <span className="num">{value}%</span>
                )}
              </span>
              {boxes
                .filter((b) => frameOfBox(b)?.id === f.id)
                .map((b) => (
                  <span
                    key={b.id}
                    className="board__box-label"
                    aria-hidden="true"
                    style={{ left: pct(b.x - f.x, f.w), top: pct(b.y - f.y, f.h), width: pct(b.w, f.w), height: pct(b.h, f.h) }}
                  >
                    {b.label}
                  </span>
                ))}
            </Link>
          );
        })}
      </nav>

      <ul className="board-list" aria-label="Módulos do quadro do projeto">
        {moduleIds.map((id) => {
          const item = findItem(id)!;
          const value = progress[id] ?? 0;
          const status = statusFromPct(value);
          return (
            <li key={id}>
              <Link to={item.to(projectId)} className="module-row" data-stage={stepOf(id)?.number} data-tint={id}>
                <StatusMark status={status} />
                <span className="module-row__text">
                  <span className="module-row__name">{stepNumber(id)}. {item.name}</span>
                  <span className="module-row__meta">{STATUS_LABEL[status]} · <span className="num">{value}%</span></span>
                </span>
                <span className="module-row__bar"><ProgressBar value={value} label={`${item.name}: ${value}%`} /></span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
