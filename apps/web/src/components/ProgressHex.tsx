import { useId } from 'react';

const HEX = '50,5 95,27.5 95,72.5 50,95 5,72.5 5,27.5';

/**
 * Hexágono que se enche de baixo para cima. Preenchimento em gradiente (barra de progresso);
 * o número é Plex Mono. A 100% vira o selo de módulo concluído.
 */
export function ProgressHex({ progress, size = 64 }: { progress: number; size?: number; color?: string }) {
  const uid = useId().replace(/:/g, '');
  const pct = Math.max(0, Math.min(100, Math.round(progress)));
  const fillHeight = 90 * (pct / 100);
  const done = pct >= 100;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" role="img" aria-label={`${pct}% preenchido`}>
      <defs>
        <clipPath id={`hx-${uid}`}>
          <polygon points={HEX} />
        </clipPath>
        <linearGradient id={`hg-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--progress-hex-start, #D6194F)" />
          <stop offset="0.5" stopColor="var(--progress-hex-mid, #C4267E)" />
          <stop offset="1" stopColor="var(--progress-hex-end, #9B2AA0)" />
        </linearGradient>
      </defs>
      <polygon points={HEX} fill="var(--paper)" />
      <rect x="0" y={95 - fillHeight} width="100" height={fillHeight} fill={`url(#hg-${uid})`} clipPath={`url(#hx-${uid})`} />
      <polygon points={HEX} stroke="var(--ink)" strokeWidth="3" fill="none" />
      {done ? (
        <path d="M32 52l13 13 24-26" stroke="#fff" strokeWidth="8" strokeLinecap="square" fill="none" />
      ) : (
        <text x="50" y="58" textAnchor="middle" fontSize="24" fontWeight="500" fontFamily="var(--font-num)" fill="var(--ink)" paintOrder="stroke" stroke="var(--paper)" strokeWidth="5">
          {pct}
        </text>
      )}
    </svg>
  );
}

/** Barra de progresso preenchida em gradiente (uso permitido do gradiente: preenchimento sem texto). */
export function ProgressBar({ value, label }: { value: number; label: string }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <div className="progress__fill" style={{ width: `${pct}%` }} />
    </div>
  );
}
