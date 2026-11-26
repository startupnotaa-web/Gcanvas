import { metodologiaDe, rotuloTipo } from '@gcanvas/shared';

interface MetodoReferenciasProps {
  moduloId: string;
  /** Usado quando o módulo ainda não está no catálogo de metodologias. */
  metodo?: string;
}

/**
 * Selo "Metodologia" do módulo: diz qual método conhecido o módulo aplica e, ao abrir,
 * lista as obras de referência. A fonte é o catálogo em @gcanvas/shared (metodologias.ts),
 * o mesmo que monta a última etapa da trilha.
 */
export function MetodoReferencias({ moduloId, metodo }: MetodoReferenciasProps) {
  const m = metodologiaDe(moduloId);
  if (!m) return metodo ? <span className="metodo metodo--simples">Metodologia: {metodo}</span> : null;

  return (
    <details className="metodo">
      <summary>
        <span className="metodo__rotulo">Metodologia</span> {m.metodo}
        <span className="metodo__abrir">
          {' · '}
          <span className="num">{m.referencias.length}</span> referências
        </span>
      </summary>
      <div className="metodo__corpo">
        <p>{m.comoAplica}</p>
        <ul className="metodo__lista">
          {m.referencias.map((r) => (
            <li key={r.titulo}>
              <span className="metodo__tipo">{rotuloTipo(r.tipo)}</span>
              <span>
                {r.autores}. <cite>{r.titulo}</cite>
                {r.ano ? <> (<span className="num">{r.ano}</span>)</> : null}.{' '}
                <span className="muted">{r.uso}</span>
                {r.url && (
                  <>
                    {' '}
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="metodo__link">
                      Acesso livre<span className="sr-only"> (abre em nova aba)</span> ↗
                    </a>
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
        {m.dica && <p className="metodo__dica">{m.dica}</p>}
      </div>
    </details>
  );
}
