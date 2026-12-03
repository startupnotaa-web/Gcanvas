import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../../components/Logo';
import { routes } from '../../lib/routes';
import '../../styles/tokens-light.css';
import '../../styles/board-tints.css';
import './landing.css';
import './sections.css';
import { Hero } from './Hero';
import { Hipotese } from './sections/Hipotese';
import { StageCurve } from './sections/StageCurve';
import { Audiences } from './sections/Audiences';
import { Evidence } from './sections/Evidence';
import { Journey } from './sections/Journey';
import { Mentor } from './sections/Mentor';
import { Institutions } from './sections/Institutions';
import { FinalCta } from './sections/FinalCta';
import { Footer } from './sections/Footer';

/** Landing pública (rota "/"). Tema claro "papel e tinta". */
export function Landing() {
  // O app usa fundo escuro no <body>; na landing o papel precisa cobrir também o overscroll.
  useEffect(() => {
    const prevBg = document.body.style.background;
    const prevColor = document.body.style.color;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const prevTheme = meta?.content;
    document.body.style.background = '#F7F5F0';
    document.body.style.color = '#111111';
    if (meta) meta.content = '#F7F5F0';
    return () => {
      document.body.style.background = prevBg;
      document.body.style.color = prevColor;
      if (meta && prevTheme !== undefined) meta.content = prevTheme;
    };
  }, []);

  return (
    <div className="gl">
      <a className="gl-skip" href="#conteudo">
        Pular para o conteúdo
      </a>

      <header className="gl-header">
        <div className="gl-container gl-header__row">
          <Link to={routes.home()} className="gl-brand" aria-label="gcanvas, página inicial">
            <Logo variant="mark" size={48} color="gradient" />
            <span className="gl-brand__word">gcanvas</span>
          </Link>
          <nav className="gl-nav" aria-label="Seções da página">
            <a className="gl-navlink" href="#como">
              Como funciona
            </a>
            <a className="gl-navlink" href="#instituicoes">
              Para instituições
            </a>
            <a className="gl-navlink" href="#mentor">
              Mentor IA
            </a>
          </nav>
          <div className="gl-header__acoes">
            <Link to={routes.login()} target="_blank" rel="noopener" className="gl-link">
              Entrar
            </Link>
            <Link to={routes.registro()} target="_blank" rel="noopener" className="gl-btn gl-btn--primary gl-btn--sm">
              Começar grátis
            </Link>
          </div>
        </div>
      </header>

      <main id="conteudo" tabIndex={-1}>
        <Hero />
        <Hipotese />
        <StageCurve />
        <Audiences />
        <Evidence />
        <Journey />
        <Mentor />
        <Institutions />
        <FinalCta />
      </main>

      <Footer />
    </div>
  );
}

export default Landing;
