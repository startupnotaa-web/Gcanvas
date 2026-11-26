import { useEffect } from 'react';
import { BOARD_H, BOARD_W, BOX_CHAMFER, boxes, crossLines, frames, strips, type Box } from '../landing/boardData';
import './quadro-impresso.css';

/**
 * Versão impressa do quadro gcanvas, em branco, para uso em sala. Gerada da mesma geometria do
 * quadro da plataforma (boardData.ts): se o quadro mudar, a versão impressa muda junto.
 * Folha A4 deitada. Em /quadro-impresso?a3 a folha é A3.
 */
const STRIP_H = 38;

function boxPath({ x, y, w, h }: Box, c = BOX_CHAMFER) {
  return `M${x + c} ${y}H${x + w}V${y + h - c}L${x + w - c} ${y + h}H${x}V${y + c}Z`;
}

/** Quebra o rótulo em até duas linhas quando a caixa é estreita. */
function linhas(label: string, w: number): string[] {
  const cabe = Math.floor((w - 16) / 7.2);
  if (label.length <= cabe) return [label];
  const palavras = label.split(' ');
  let a = '';
  while (palavras.length && (a + ' ' + palavras[0]).trim().length <= cabe) a = `${a} ${palavras.shift()}`.trim();
  return [a || palavras.shift()!, palavras.join(' ')].filter(Boolean);
}

export function QuadroImpresso() {
  const a3 = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('a3');

  useEffect(() => {
    document.title = 'gcanvas · Quadro do projeto (para imprimir)';
    document.documentElement.dataset.folha = a3 ? 'a3' : 'a4';
    return () => {
      delete document.documentElement.dataset.folha;
    };
  }, [a3]);

  const ordem = [...strips].sort((a, b) => a.order - b.order);

  return (
    <main className="qi">
      {a3 && <style>{'@page { size: A3 landscape; margin: 9mm; }'}</style>}
      <header className="qi__head">
        <div>
          <p className="qi__marca">gcanvas</p>
          <h1 className="qi__titulo">Quadro do projeto</h1>
          <p className="qi__sub">Síntese inicial do negócio em sete etapas. Os capítulos do Planejamento aprofundam cada parte.</p>
        </div>
        <dl className="qi__campos">
          <div><dt>Projeto</dt><dd /></div>
          <div><dt>Equipe</dt><dd /></div>
          <div><dt>Data</dt><dd /></div>
        </dl>
      </header>

      <svg className="qi__quadro" viewBox={`-2 -2 ${BOARD_W + 4} ${BOARD_H + 4}`} role="img" aria-label="Quadro gcanvas em branco, com sete etapas numeradas">
        {frames.map((f) => (
          <rect key={f.id} x={f.x} y={f.y} width={f.w} height={f.h} className="qi__moldura" />
        ))}
        {strips.map((s) => (
          <g key={s.id}>
            <rect x={s.x} y={s.y} width={s.w} height={STRIP_H} className="qi__faixa" />
            <rect x={s.x + 9} y={s.y + 9} width={20} height={20} className="qi__num-caixa" />
            <text x={s.x + 19} y={s.y + 24} className="qi__num" textAnchor="middle">{s.order}</text>
            <text x={s.x + 38} y={s.y + 25} className="qi__faixa-texto">{s.title}</text>
          </g>
        ))}
        {crossLines.map(([x1, y1, x2, y2], i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="qi__cruz" />
        ))}
        {boxes.map((b) => (
          <g key={b.id}>
            <path d={boxPath(b)} className="qi__caixa" />
            {linhas(b.label, b.w).map((t, i) => (
              <text key={i} x={b.x + 8} y={b.y + 17 + i * 14} className="qi__rotulo">{t}</text>
            ))}
          </g>
        ))}
      </svg>

      <footer className="qi__pe">
        <p>
          Ordem de leitura:{' '}
          {ordem.map((s, i) => (
            <span key={s.id}>{i > 0 && ' → '}{s.order} {s.title.replace(' de performance', '')}</span>
          ))}
        </p>
        <p>gcanvas.app</p>
      </footer>
    </main>
  );
}
