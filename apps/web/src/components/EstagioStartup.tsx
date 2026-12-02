import { useId } from 'react';
import { Link } from 'react-router-dom';
import { Check, Circle } from 'lucide-react';
import { ESTAGIOS_STARTUP, MODULO_ESTAGIO, avaliarEstagio, type ChaveDeclarada } from '@gcanvas/shared';
import { useProjectStore } from '../store/useProjectStore';
import { routes } from '../lib/routes';
import { JornadaGcanvas, MENSAGEM_GCANVAS } from './JornadaGcanvas';

const EMPTY: Record<string, any> = {};

/**
 * Faixa de estágio na página do projeto: onde a startup está, comprovado por evidências, e o que falta
 * para o próximo estágio. Critérios da operação real são marcados pela própria pessoa.
 */
export function EstagioStartup({ projectId }: { projectId: string }) {
  const hipoteses = useProjectStore((s) => s.modules.hipoteses?.campos) ?? EMPTY;
  const pmf = useProjectStore((s) => s.modules.pmf?.campos) ?? EMPTY;
  const estagio = useProjectStore((s) => s.modules[MODULO_ESTAGIO]?.campos) ?? EMPTY;
  const updateFields = useProjectStore((s) => s.updateFields);
  const id = useId();
  const a = avaliarEstagio({ hipoteses, pmf, estagio });
  const proximo = ESTAGIOS_STARTUP.find((e) => e.id === a.proximo);
  const atual = ESTAGIOS_STARTUP[a.indice];

  const declarar = (chave: ChaveDeclarada, valor: boolean) => {
    const declarados = { ...(estagio.declarados ?? {}), [chave]: valor };
    updateFields(MODULO_ESTAGIO, { declarados }, Math.round(((a.indice + 1) / ESTAGIOS_STARTUP.length) * 100));
  };

  return (
    <section className="estagio" aria-labelledby={id}>
      <h2 id={id} className="sr-only">Estágio da startup</h2>
      <p className="estagio__mensagem">{MENSAGEM_GCANVAS}</p>
      <ol className="estagio__trilha">
        {ESTAGIOS_STARTUP.map((e, i) => (
          <li key={e.id} className={i < a.indice ? 'is-done' : i === a.indice ? 'is-current' : ''} aria-current={i === a.indice ? 'step' : undefined}>
            {e.nome}{i < a.indice && <span className="sr-only"> (concluído)</span>}{i === a.indice && <span className="sr-only"> (estágio atual)</span>}
          </li>
        ))}
      </ol>
      {proximo ? (
        <div className="estagio__falta">
          <p>Para chegar a <strong>{proximo.nome}</strong>:</p>
          <ul>
            {a.criterios.map((c) => (
              <li key={c.id} className={c.ok ? 'is-ok' : ''}>
                {c.fonte === 'declarado' && c.chave ? (
                  <label>
                    <input type="checkbox" checked={c.ok} onChange={(ev) => declarar(c.chave!, ev.target.checked)} /> {c.texto}
                    <span className="muted"> (você confirma)</span>
                  </label>
                ) : (
                  <>
                    {c.ok ? <Check size={14} aria-hidden="true" /> : <Circle size={12} aria-hidden="true" />}
                    <span>{c.texto}</span><span className="sr-only">{c.ok ? ': cumprido' : ': pendente'}</span>
                  </>
                )}
              </li>
            ))}
          </ul>
          <p className="estagio__links">
            <Link to={routes.hipoteses(projectId)}>Registrar evidências no Quadro de Hipóteses</Link>
            <span aria-hidden="true"> · </span>
            <Link to={routes.investidores(projectId)}>Recursos típicos deste estágio: {atual.recursos}</Link>
          </p>
        </div>
      ) : (
        <p className="estagio__falta">Estágio final da curva. Recursos típicos: {atual.recursos}.</p>
      )}
      <details className="estagio__jornada">
        <summary>Como o gcanvas acompanha o seu negócio</summary>
        <JornadaGcanvas atual={a.indice} comCabecalho={false} />
      </details>
    </section>
  );
}
