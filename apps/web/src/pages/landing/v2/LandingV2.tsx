import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from '../../../components/Logo';
import { routes } from '../../../lib/routes';
import heroImage from './janela.png';
import heroVideo from '../../../../../../layouts/v.hero.mp4';
import './landing-v2.css';

function openInstitutionalEmail(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const email = String(new FormData(event.currentTarget).get('email') ?? '').trim();
  const subject = encodeURIComponent('G-Canvas na minha instituição');
  const body = encodeURIComponent(`Olá! Gostaria de levar o G-Canvas para a minha instituição.\n\nE-mail para contato: ${email}`);
  window.location.href = `mailto:contato@gcanvas.app?subject=${subject}&body=${body}`;
}

function moveScene(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== 'mouse') return;
  const scene = event.currentTarget;
  const { left, top, width, height } = scene.getBoundingClientRect();
  scene.style.setProperty('--hero-x', String((event.clientX - left) / width - 0.5));
  scene.style.setProperty('--hero-y', String((event.clientY - top) / height - 0.5));
}

function resetScene(event: PointerEvent<HTMLDivElement>) {
  event.currentTarget.style.removeProperty('--hero-x');
  event.currentTarget.style.removeProperty('--hero-y');
}

export function LandingV2() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [allowMotion, setAllowMotion] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => setAllowMotion(!preference.matches);
    syncPreference();
    preference.addEventListener('change', syncPreference);
    return () => preference.removeEventListener('change', syncPreference);
  }, []);

  function toggleVideo() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play().catch(() => setPlaying(false));
    else video.pause();
  }

  return (
    <div className="landing-v2" onPointerMove={moveScene} onPointerLeave={resetScene} onPointerCancel={resetScene}>
      <img className="landing-v2__scene" src={heroImage} alt="" fetchPriority="high" />
      {allowMotion && (
        <video
          ref={videoRef}
          className={`landing-v2__scene landing-v2__video${videoReady ? ' is-ready' : ''}`}
          src={heroVideo}
          aria-hidden="true"
          autoPlay
          muted
          loop
          playsInline
          onPlay={() => setPlaying(true)}
          onPlaying={() => setVideoReady(true)}
          onPause={() => setPlaying(false)}
          onError={() => { setVideoReady(false); setPlaying(false); }}
        />
      )}
      <div className="landing-v2__mist" aria-hidden="true" />

      <header className="landing-v2__header">
        <nav className="landing-v2__nav" aria-label="Navegação principal">
          <a href="/#como">Como funciona</a>
          <a href="/#instituicoes">Para a coordenação</a>
          <a href="mailto:contato@gcanvas.app">Contato</a>
          <Link to={routes.login()} target="_blank" rel="noopener">Entrar</Link>
        </nav>
      </header>

      <main className="landing-v2__content" aria-labelledby="landing-v2-title">
        <p className="landing-v2__audience">Para universidades e incubadoras</p>
        <h1 id="landing-v2-title">Existem ideias que merecem ir <strong>mais longe.</strong></h1>
        <p className="landing-v2__tagline">Da ideia ao pitch.</p>
        <p className="landing-v2__description">Estruture, valide e transforme projetos em negócios.</p>
        <form className="landing-v2__action" onSubmit={openInstitutionalEmail}>
          <input
            type="email"
            name="email"
            autoComplete="email"
            aria-label="E-mail para contato"
            placeholder="Digite seu e-mail"
            required
          />
          <button className="landing-v2__primary" type="submit" title="Abrir mensagem no aplicativo de e-mail">
            Levar para minha instituição
            <ArrowRight size={19} aria-hidden="true" />
          </button>
        </form>
      </main>

      <Link className="landing-v2__brand" to="/landing-v2" aria-label="G-Canvas, início">
        <Logo variant="mark" size={32} />
        <span>gcanvas</span>
      </Link>
      {allowMotion && videoReady && (
        <button
          type="button"
          className="landing-v2__video-toggle"
          onClick={toggleVideo}
          aria-label={playing ? 'Pausar vídeo de fundo' : 'Reproduzir vídeo de fundo'}
        >
          {playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}
