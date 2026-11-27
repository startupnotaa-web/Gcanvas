import { JornadaGcanvas, MENSAGEM_GCANVAS } from '../../../components/JornadaGcanvas';

/**
 * Onde o gcanvas atua: a jornada de maturidade do negócio, o que o gcanvas oferece em cada estágio e o
 * ciclo de aprendizagem. Substitui a curva com o "vale da morte", que mostrava o gcanvas só em ideação
 * e validação.
 */
export function StageCurve() {
  return (
    <section className="gl-section gl-curva" aria-labelledby="curva-title">
      <div className="gl-container">
        <p className="gl-label">Onde o gcanvas atua</p>
        <h2 id="curva-title" className="gl-h2">Da ideia à escala, com evidências em cada passo.</h2>
        <p className="gl-lede">{MENSAGEM_GCANVAS}</p>
        <JornadaGcanvas comCabecalho={false} compacto />
      </div>
    </section>
  );
}
