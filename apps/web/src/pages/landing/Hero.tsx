import { Link } from 'react-router-dom';
import { routes } from '../../lib/routes';

/** Abertura: o produto em uma frase e um cartão do Quadro de Hipóteses (exemplo fictício). */
export function Hero() {
  return (
    <section className="gl-hero" aria-labelledby="hero-title">
      <div className="gl-container gl-hero__grid">
        <div className="gl-hero__copy">
          <p className="gl-label">Para estudantes, profissionais e incubadoras</p>
          <h1 id="hero-title" className="gl-display">
            Da ideia ao <span className="gl-grad">pitch</span>.
          </h1>
          <p className="gl-lead">
            Estruture seu projeto, teste suas hipóteses e prepare seu pitch. Ao longo da jornada,
            o Mentor IA faz perguntas para ajudar você a aprofundar suas decisões.
          </p>
          <div className="gl-actions">
            <Link className="gl-btn gl-btn--primary" to={routes.registro()} target="_blank" rel="noopener">
              Começar grátis
            </Link>
            <a className="gl-btn gl-btn--secondary" href="#instituicoes">
              Levar para minha instituição
            </a>
          </div>
        </div>

        <figure className="gl-hero__board">
          <div className="gl-hip">
            <div className="gl-hip__head">
              <span>Hipótese · receita</span>
              <span className="gl-hip__status">Em teste</span>
            </div>
            <p className="gl-hip__texto">Cooperativas pagariam uma assinatura mensal para detectar pragas cedo com IA.</p>
            <dl className="gl-hip__dados">
              <div><dt>Experimento</dt><dd>Entrevistas com técnicos de cooperativas</dd></div>
              <div><dt>Critério de sucesso</dt><dd>3 de 5 dizem que pagariam</dd></div>
              <div><dt>Evidências</dt><dd>3 entrevistas anexadas</dd></div>
            </dl>
            <div className="gl-hip__barra" aria-hidden="true"><span style={{ width: '60%' }} /></div>
            <p className="gl-hip__ia">
              <span className="gl-hip__ia-tag">IA</span>
              Dois técnicos citaram perda por praga sem você perguntar. Quanto a cooperativa perdeu na última safra?
            </p>
          </div>
          <figcaption className="gl-hero__caption">Exemplo ilustrativo do Quadro de Hipóteses, com a startup fictícia Safra Atenta.</figcaption>
        </figure>
      </div>
    </section>
  );
}
