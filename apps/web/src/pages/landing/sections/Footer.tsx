import { Link } from 'react-router-dom';
import { Logo } from '../../../components/Logo';
import { routes } from '../../../lib/routes';

/**
 * TODO(jurídico): ainda não existem páginas públicas de termos e de privacidade
 * (só há configurações de privacidade dentro do app). Quando existirem, troque os
 * dois <span> por <Link> / <a>.
 */
export function Footer() {
  return (
    <footer className="gl-footer">
      <div className="gl-container gl-footer__grid">
        <div>
          <Link to={routes.home()} className="gl-brand gl-brand--inverse" aria-label="gcanvas, página inicial">
            <Logo variant="mark" size={44} color="gradient" />
            <span className="gl-brand__word">gcanvas</span>
          </Link>
          <p className="gl-footer__co">
            Hub Gênesis Ltda.
            <br />
            CNPJ 38.028.418/0001-80
          </p>
        </div>

        <nav aria-label="Links legais e contato">
          <ul className="gl-footer__links">
            <li>
              <span>Termos de uso (em breve)</span>
            </li>
            <li>
              <span>Política de privacidade (em breve)</span>
            </li>
            <li>
              <a className="gl-link gl-link--inverse" href="mailto:contato@gcanvas.app">
                contato@gcanvas.app
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="gl-container">
        <p className="gl-footer__legal">© {new Date().getFullYear()} Hub Gênesis Ltda. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
}
