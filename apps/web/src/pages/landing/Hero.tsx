import { Link } from 'react-router-dom';
import { routes } from '../../lib/routes';
import { GCanvasBoard } from './GCanvasBoard';
import { exampleProject } from './boardData';

/** Abertura: o produto em uma frase e o quadro do projeto se montando. */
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
            Modele sua startup passo a passo, teste suas suposições com clientes de verdade e chegue ao
            investidor com evidências, não só com slides.
          </p>
          <div className="gl-actions">
            <Link className="gl-btn gl-btn--primary" to={routes.registro()}>
              Começar grátis
            </Link>
            <a className="gl-btn gl-btn--secondary" href="#instituicoes">
              Levar para minha instituição
            </a>
          </div>
        </div>

        <figure className="gl-hero__board">
          <GCanvasBoard />
          <figcaption className="gl-hero__caption">
            Exemplo ilustrativo do quadro, com a startup fictícia {exampleProject.name}.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
