import type { ModuleStatus } from './Badge';

const HEX = '12,2 21,7 21,17 12,22 3,17 3,7';

/**
 * Marcador de etapa. O estado é dado pela forma, não pela cor (a cor só identifica a etapa:
 * o contorno usa --stage-edge de um ancestral com data-stage; o número segue em --ink para ter 4,5:1):
 * vazio = hexágono oco · em andamento = metade preenchida · concluído = cheio com ✓.
 * Texto equivalente fica em .sr-only.
 */
export function StatusMark({ status, number }: { status: ModuleStatus; number?: number }) {
  return (
    <span className="mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <defs>
          <clipPath id="mark-half">
            <rect x="0" y="12" width="24" height="12" />
          </clipPath>
        </defs>
        {status === 'concluido' ? (
          <>
            <polygon points={HEX} fill="var(--ink)" stroke="var(--stage-edge, var(--ink))" strokeWidth="1.5" />
            <path d="M8 12.5l3 3 5-6" stroke="var(--paper)" strokeWidth="2" strokeLinecap="square" />
          </>
        ) : (
          <>
            {status === 'andamento' && <polygon points={HEX} fill="var(--ink)" fillOpacity="0.28" clipPath="url(#mark-half)" />}
            <polygon points={HEX} stroke="var(--stage-edge, var(--ink))" strokeWidth={status === 'andamento' ? 2.25 : 1.5} />
            {number !== undefined && (
              <text x="12" y="16" textAnchor="middle" fontSize="11" fontWeight="500" fontFamily="var(--font-num)" fill="var(--ink)">
                {number}
              </text>
            )}
          </>
        )}
      </svg>
    </span>
  );
}
