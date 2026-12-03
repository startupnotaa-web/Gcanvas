import { Link } from 'react-router-dom';
import { routes } from '../../../lib/routes';

/** As duas formas de usar: sozinho ou com uma turma. */
export function Audiences() {
  return (
    <section className="gl-section gl-section--paper2" aria-labelledby="publicos-title">
      <div className="gl-container">
        <p className="gl-label">Duas formas de usar</p>
        <h2 id="publicos-title" className="gl-h2">Sozinho no seu ritmo, ou com toda uma turma.</h2>
        <div className="gl-cards">
          <article className="gl-card">
            <p className="gl-card__eyebrow">Para você</p>
            <h3 className="gl-h3">Estudantes, profissionais e empreendedores</h3>
            <p>
              A jornada se baseia em práticas consolidadas de empreendedorismo (Lean Startup, Desenvolvimento
              de Clientes e Design Thinking) para levar você da ideia ao pitch com suposições testadas.
            </p>
            <ul className="gl-list">
              <li>Jornada guiada da ideação ao pitch, uma pergunta por vez</li>
              <li>Quadro de Hipóteses: o que você supõe e o que já testou</li>
              <li>Mentor IA que pergunta antes de responder</li>
              <li>Plano financeiro calculado e pitch em seis formatos</li>
            </ul>
            <Link className="gl-btn gl-btn--primary" to={routes.registro()} target="_blank" rel="noopener">Começar grátis</Link>
          </article>
          <article className="gl-card gl-card--ink">
            <p className="gl-card__eyebrow">Modo Incubação</p>
            <h3 className="gl-h3">Universidades, incubadoras e programas</h3>
            <p>
              Pensado para programas de incubação que seguem o Modelo CERNE 2025: a turma organizada pelos cinco
              eixos do empreendimento, com fases, entregáveis por etapa e acompanhamento contínuo.
            </p>
            <ul className="gl-list">
              <li>Painel da turma nos cinco eixos, com a evidência de cada nota</li>
              <li>Metas por semestre e alerta de eixo abaixo do mínimo</li>
              <li>Dossiê para cada mentoria</li>
              <li>Turmas com entrada pelo Google <span className="gl-soon">em breve</span></li>
            </ul>
            <a className="gl-btn gl-btn--secondary" href="#instituicoes">Conhecer o Modo Incubação</a>
          </article>
        </div>
      </div>
    </section>
  );
}
