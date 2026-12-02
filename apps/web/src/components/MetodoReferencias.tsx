import { bibliografia, metodologiaDe, rotuloTipo, type Referencia } from '@gcanvas/shared';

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

  const { basica, complementar } = bibliografia(m);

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
        <ListaReferencias titulo="Bibliografia básica" itens={basica} />
        {complementar.length > 0 && <ListaReferencias titulo="Bibliografia complementar" itens={complementar} />}
        {m.dica && <p className="metodo__dica">{m.dica}</p>}
      </div>
    </details>
  );
}

function ListaReferencias({ titulo, itens }: { titulo: string; itens: Referencia[] }) {
  return (
    <section className="metodo__grupo">
      <h4 className="metodo__grupo-titulo">{titulo}</h4>
      <ul className="metodo__lista">
        {itens.map((r) => (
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
    </section>
  );
}
