import { GLOSSARIO_INVESTIDOR } from '@gcanvas/shared';

/** Glossário de captação, em leitura. Cada termo traz a fórmula e, quando conferida, a fonte. */
export function GlossarioInvestidor() {
  return (
    <section className="glossario-investidor" aria-labelledby="glossario-investidor-titulo">
      <h2 id="glossario-investidor-titulo">Glossário de captação</h2>
      <p className="muted">Definições de uso comum no ecossistema de inovação e venture capital. Fórmulas são exemplos de cálculo, não normas.</p>
      <dl className="glossario-investidor__lista">
        {GLOSSARIO_INVESTIDOR.map((t) => (
          <div key={t.termo} className="glossario-investidor__item">
            <dt>{t.termo}</dt>
            <dd>
              {t.definicao}
              {t.formula && <span className="glossario-investidor__formula"> Fórmula: {t.formula}.</span>}
              {t.fonte && <span className="glossario-investidor__fonte"> Fonte: {t.fonte}.</span>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
