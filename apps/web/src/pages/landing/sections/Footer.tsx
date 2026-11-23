import { Link } from 'react-router-dom';
import { routes } from '../../../lib/routes';

/** Rodapé: origem do projeto, apoio institucional e documentos legais. */
export function Footer() {
  return (
    <footer className="gl-footer" aria-label="Origem do projeto e documentos legais">
      <div className="gl-container gl-footer__grid">
        <div>
          <p className="gl-footer__eyebrow">Inovação em Tecnologia Educacional</p>
          <p>Desenvolvido no âmbito do Programa Startup Lab — Núcleo de Empreendedorismo e Inovação.</p>
        </div>
        <div>
          <p className="gl-footer__eyebrow">Apoio institucional</p>
          <p>UNIAENE</p>
        </div>
      </div>
      <div className="gl-container">
        <nav aria-label="Documentos legais">
          <ul className="gl-footer__links gl-footer__links--row">
            <li><Link to={routes.termos()}>Termos de uso</Link></li>
            <li><Link to={routes.privacidade()}>Política de privacidade (LGPD)</Link></li>
            <li><a href="mailto:contato@gcanvas.app">contato@gcanvas.app</a></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
