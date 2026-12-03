import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../../../components/Logo';
import { routes } from '../../../lib/routes';
import projectBoard from './quadro-projeto.png';
import { LandingV3Content } from './LandingV3Content';
import './landing-v3.css';

export function LandingV3() {
  const stageRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const scene = sceneRef.current;
    if (!stage || !scene) return;

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    function updateScene() {
      frame = 0;
      if (preference.matches) return;

      const bounds = stage!.getBoundingClientRect();
      const travel = Math.max(1, bounds.height - scene!.clientHeight);
      const progress = Math.min(1, Math.max(0, -bounds.top / travel));
      scene!.style.setProperty('--v3-progress', String(progress));
    }

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(updateScene);
    }

    updateScene();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    preference.addEventListener('change', scheduleUpdate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      preference.removeEventListener('change', scheduleUpdate);
    };
  }, []);

  return (
    <div className="landing-v3">
      <header className="landing-v3__header">
        <Link to="/landing-v3" className="landing-v3__brand">
          <span aria-hidden="true"><Logo variant="mark" size={40} /></span>
          G-Canvas
        </Link>
        <nav className="landing-v3__navigation" aria-label="Navegação principal">
          <a href="#v3-produto">Explorar</a>
          <Link to={routes.login()} target="_blank" rel="noopener" className="landing-v3__login">Entrar</Link>
        </nav>
      </header>

      <main>
        <section ref={stageRef} className="landing-v3__stage" aria-labelledby="landing-v3-title">
          <div ref={sceneRef} className="landing-v3__scene">
            <div className="landing-v3__intro">
              <h1 id="landing-v3-title">Ideias que merecem <em>ir mais longe.</em></h1>
              <p>Organize seu projeto, valide hipóteses e prepare o pitch com o G-Canvas.</p>
            </div>

            <Link to={routes.registro()} target="_blank" rel="noopener" className="landing-v3__cta">Criar meu projeto</Link>
            <p className="landing-v3__scroll-hint">Role para abrir o notebook</p>

            <figure className="landing-v3__device">
              <div className="landing-v3__laptop">
                <div className="landing-v3__lid">
                  <div className="landing-v3__lid-back" aria-hidden="true" />
                  <div className="landing-v3__display">
                    <img
                      src={projectBoard}
                      width={1520}
                      height={809}
                      alt="Quadro do Projeto Aurora no G-Canvas, com módulos de ideação, planejamento, validação e pitch."
                    />
                  </div>
                </div>
                <div className="landing-v3__base" aria-hidden="true">
                  <div className="landing-v3__keys" />
                  <div className="landing-v3__trackpad" />
                </div>
              </div>
              <figcaption className="landing-v3__caption">Quadro do Projeto · Projeto Aurora</figcaption>
            </figure>
          </div>
        </section>
        <LandingV3Content />
      </main>
      <footer className="landing-v3__footer">
        <Link to="/landing-v3">G-Canvas</Link>
        <nav aria-label="Links institucionais">
          <Link to={routes.termos()}>Termos de uso</Link>
          <Link to={routes.privacidade()}>Privacidade</Link>
          <a href="mailto:contato@gcanvas.app">Contato</a>
        </nav>
      </footer>
    </div>
  );
}
