import { Link } from 'react-router-dom';
import { termosDoModulo } from '@gcanvas/shared';
import { TermoLink } from './GlossarioContexto';

/** Resumo dos termos de um módulo, recolhido por padrão para não interromper a leitura. Lê a fonte única do glossário. */
export function GlossarioResumo({ moduleId }: { moduleId: string }) {
  const termos = termosDoModulo(moduleId);
  if (termos.length === 0) return null;

  return (
    <details className="glossario-resumo">
      <summary>Termos deste módulo ({termos.length})</summary>
      <dl className="glossario-investidor__lista">
        {termos.map((t) => (
          <div key={t.termo} className="glossario-investidor__item">
            <dt><TermoLink nome={t.termo} /></dt>
            <dd>
              {t.definicao}
              {t.formula && <span className="glossario-investidor__formula"> Fórmula: {t.formula}.</span>}
              {t.fonte && <span className="glossario-investidor__fonte"> Fonte: {t.fonte}.</span>}
            </dd>
          </div>
        ))}
      </dl>
      <p className="muted">
        <Link to="/app/glossario">Ver o glossário completo</Link>
      </p>
    </details>
  );
}
