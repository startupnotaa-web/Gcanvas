import { Link } from 'react-router-dom';
import { Logo } from '../../components/Logo';
import { routes } from '../../lib/routes';
import heroImage from './imghero.png';
import './landing-v2.css';

export function LandingV2() {
  return (
    <div className="landing-v2">
      <img className="landing-v2__scene" src={heroImage} alt="" fetchPriority="high" />
      <div className="landing-v2__mist" aria-hidden="true" />

      <header className="landing-v2__header">
        <nav className="landing-v2__nav" aria-label="Navegação principal">
          <a href="/#como">Como funciona</a>
          <a href="/#instituicoes">Para a coordenação</a>
          <a href="mailto:contato@gcanvas.app">Contato</a>
          <Link to={routes.login()}>Entrar</Link>
        </nav>
      </header>

      <main className="landing-v2__content" aria-labelledby="landing-v2-title">
        <p className="landing-v2__audience">Para universidades e incubadoras</p>
        <h1 id="landing-v2-title">Existem ideias que merecem ir <strong>mais longe.</strong></h1>
        <p className="landing-v2__tagline">Da ideia ao pitch.</p>
        <p className="landing-v2__description">Estruture, valide e transforme projetos em negócios.</p>
        <div className="landing-v2__action">
          <a className="landing-v2__primary" href="/#instituicoes">Levar para minha instituição</a>
        </div>
      </main>

      <Link className="landing-v2__brand" to="/landing-v2" aria-label="G-Canvas, início">
        <Logo variant="mark" size={32} />
        <span>gcanvas</span>
      </Link>
    </div>
  );
}
