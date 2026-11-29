import { GLOSSARIO_PROPRIEDADE_INDUSTRIAL } from '@gcanvas/shared';

/** Glossário de marcas, patentes, Lei de Inovação, ICT e NIT, em leitura. Cada termo traz a fonte da lei consultada. */
export function GlossarioPropriedadeIndustrial() {
  return (
    <section className="glossario-investidor" aria-labelledby="glossario-pi-titulo">
      <h2 id="glossario-pi-titulo">Propriedade industrial, inovação e tributos</h2>
      <p className="muted">Termos de marcas, patentes, da Lei de Inovação e da reforma tributária do consumo. Não é aconselhamento jurídico: consulte um advogado ou o NIT da sua instituição antes de decidir.</p>
      <dl className="glossario-investidor__lista">
        {GLOSSARIO_PROPRIEDADE_INDUSTRIAL.map((t) => (
          <div key={t.termo} className="glossario-investidor__item">
            <dt>{t.termo}</dt>
            <dd>
              {t.definicao}
              {t.fonte && <span className="glossario-investidor__fonte"> Fonte: {t.fonte}.</span>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
