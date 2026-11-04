import { GCanvasBoard } from './GCanvasBoard';
import { exampleProject } from './boardData';

export function Hero() {
  return (
    <section className="gl-hero" aria-labelledby="hero-title">
      <div className="gl-container gl-hero__grid">
        <div className="gl-hero__copy">
          <p className="gl-label">Metodologia G-Canvas · para universidades e incubadoras</p>

          <h1 id="hero-title" className="gl-display">
            Da ideia ao <span className="gl-grad">pitch</span>.
          </h1>

          <p className="gl-lead">
            Seus alunos estruturam, validam e apresentam projetos de negócio com uma metodologia
            acadêmica, trilhas de aprendizado e diagnóstico por IA.
          </p>

          <div className="gl-actions">
            <a className="gl-btn gl-btn--primary" href="#contato">
              Levar para minha instituição
            </a>
            <a className="gl-btn gl-btn--secondary" href="#como-funciona">
              Ver como funciona
            </a>
          </div>

          <p className="gl-author">
            Metodologia criada por <span className="gl-mark">Jó Santos da Silva</span>, Mestre em
            Administração.
          </p>
        </div>

        <figure className="gl-hero__board">
          <GCanvasBoard />
          <figcaption className="gl-hero__caption">
            Projeto exemplo: {exampleProject.name}.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
