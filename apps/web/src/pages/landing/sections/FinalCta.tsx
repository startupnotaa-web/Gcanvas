import { Link } from 'react-router-dom';
import { routes } from '../../../lib/routes';

export function FinalCta() {
  return (
    <section className="gl-section gl-section--center gl-section--paper2" aria-labelledby="cta-title">
      <div className="gl-container">
        <h2 id="cta-title" className="gl-h2">Sua próxima ideia merece mais do que um palpite.</h2>
        <div className="gl-actions gl-actions--center">
          <Link className="gl-btn gl-btn--primary" to={routes.registro()} target="_blank" rel="noopener">Começar grátis</Link>
        </div>
      </div>
    </section>
  );
}
