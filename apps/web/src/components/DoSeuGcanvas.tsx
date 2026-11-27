import { Link } from 'react-router-dom';
import { routes } from '../lib/routes';
import { findItem } from '../lib/journey';
import { PONTE_GCANVAS } from '../lib/ponteGcanvas';
import { useProjectStore } from '../store/useProjectStore';

/**
 * "Do seu gcanvas": no topo de um capítulo do Planejamento, o que a pessoa já escreveu no quadro
 * sobre essa dimensão. O quadro é a síntese; o capítulo aprofunda (como, quanto, quando).
 */
export function DoSeuGcanvas({ projectId, moduloId }: { projectId: string; moduloId: string }) {
  const modules = useProjectStore((s) => s.modules);
  const fontes = PONTE_GCANVAS[moduloId];
  if (!fontes?.length) return null;

  const itens = fontes.map((f) => {
    const v = modules[f.modulo]?.campos?.[f.campo];
    return { ...f, texto: typeof v === 'string' ? v.trim() : '' };
  });
  const preenchidos = itens.filter((i) => i.texto);
  const faltando = itens.filter((i) => !i.texto);

  return (
    <details className="ponte" open>
      <summary className="ponte__summary">
        <span className="ponte__title">Do seu gcanvas</span>
        <span className="ponte__sub">No quadro você escreveu o quê. Aqui você detalha como, quanto e quando.</span>
      </summary>
      {preenchidos.length > 0 ? (
        <dl className="ponte__lista">
          {preenchidos.map((i) => (
            <div key={`${i.modulo}.${i.campo}`} className="ponte__item">
              <dt>
                <Link to={routes.canvas(projectId, i.modulo)}>{findItem(i.modulo)?.name ?? i.modulo}</Link> · {i.rotulo}
              </dt>
              <dd>{i.texto}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="ponte__vazio">Você ainda não preencheu no quadro as partes que este capítulo aprofunda.</p>
      )}
      {faltando.length > 0 && (
        <p className="ponte__falta">
          Ainda sem resposta no quadro:{' '}
          {faltando.map((i, k) => (
            <span key={`${i.modulo}.${i.campo}`}>
              {k > 0 && '; '}
              {i.rotulo.toLowerCase()} (<Link to={routes.canvas(projectId, i.modulo)}>{findItem(i.modulo)?.name ?? i.modulo}</Link>)
            </span>
          ))}
          . Vale preencher lá primeiro: o quadro é a base deste capítulo.
        </p>
      )}
    </details>
  );
}
