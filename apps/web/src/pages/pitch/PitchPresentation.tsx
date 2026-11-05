import { useEffect, useState, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, LogOut, StickyNote } from 'lucide-react';
import { api } from '../../lib/api';
import { routes } from '../../lib/routes';
import { Button, buttonClass } from '../../components/Button';
import { HexLoader } from '../../components/HexLoader';
import { Notice } from '../../components/Notice';

interface Slide {
  numero: number;
  titulo: string;
  bullets?: string[];
  notas?: string;
}

/** Apresentação em tela cheia, papel e tinta. Setas e espaço avançam, N mostra as notas, Esc sai. */
export function PitchPresentation() {
  const { id, pitchId } = useParams<{ id: string; pitchId: string }>();
  const navigate = useNavigate();

  const [slides, setSlides] = useState<Slide[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [index, setIndex] = useState(0);
  const [showNotes, setShowNotes] = useState(false);

  useEffect(() => {
    api
      .get(`/pitch/${pitchId}`)
      .then((res) => setSlides(res.data?.conteudo?.slides ?? []))
      .catch(() => setFailed(true));
  }, [pitchId]);

  // Tela cheia ao abrir; sai ao fechar.
  useEffect(() => {
    document.documentElement.requestFullscreen?.().catch(() => {});
    return () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, []);

  const exit = useCallback(() => navigate(routes.pitch(id!)), [navigate, id]);

  useEffect(() => {
    if (!slides || slides.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        setIndex((i) => Math.min(i + 1, slides.length - 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        setIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Home') setIndex(0);
      else if (e.key === 'End') setIndex(slides.length - 1);
      else if (e.key === 'n' || e.key === 'N') setShowNotes((s) => !s);
      else if (e.key === 'Escape') exit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [slides, exit]);

  if (failed) {
    return (
      <div className="app deck">
        <div className="deck__stage">
          <Notice title="Não foi possível abrir a apresentação." action={<Link to={routes.pitch(id!)} className={buttonClass('primary')}>Voltar ao pitch</Link>}>
            A conexão pode ter caído, ou o pitch não existe mais.
          </Notice>
        </div>
      </div>
    );
  }
  if (!slides) {
    return (
      <div className="app deck">
        <div className="deck__stage" role="status"><HexLoader size={40} label="Abrindo a apresentação…" /></div>
      </div>
    );
  }
  if (slides.length === 0) {
    return (
      <div className="app deck">
        <div className="deck__stage">
          <Notice kind="warn" title="Este pitch não tem slides." action={<Link to={routes.pitch(id!)} className={buttonClass('primary')}>Voltar ao pitch</Link>}>
            Gere o pitch de novo na página Pitch.
          </Notice>
        </div>
      </div>
    );
  }

  const slide = slides[index];

  return (
    <div className="app deck" role="region" aria-label="Apresentação do pitch">
      <div className="deck__bar">
        <span className="deck__brand">gcanvas.app</span>
        <span aria-live="polite">
          Slide <span className="num">{index + 1}</span> de <span className="num">{slides.length}</span>
        </span>
      </div>

      <div className="deck__stage">
        <h1 className="deck__title">{slide.titulo}</h1>
        <ul className="deck__bullets">
          {(slide.bullets ?? []).map((b, i) => <li key={i}>{b}</li>)}
        </ul>
        {showNotes && (
          <div className="deck__notes" id="notas">
            <p><strong>Notas de quem apresenta</strong></p>
            <p>{slide.notas || 'Este slide não tem notas.'}</p>
          </div>
        )}
      </div>

      <div className="deck__controls">
        <p className="deck__keys">Setas ou espaço mudam de slide. N mostra as notas. Esc sai.</p>
        <div className="cluster">
          <Button onClick={() => setIndex((i) => Math.max(i - 1, 0))} disabled={index === 0}>
            <ArrowLeft size={18} aria-hidden="true" /> Slide anterior
          </Button>
          <Button variant="primary" onClick={() => setIndex((i) => Math.min(i + 1, slides.length - 1))} disabled={index === slides.length - 1}>
            Próximo slide <ArrowRight size={18} aria-hidden="true" />
          </Button>
          <Button onClick={() => setShowNotes((s) => !s)} aria-pressed={showNotes} aria-controls={showNotes ? "notas" : undefined}>
            <StickyNote size={18} aria-hidden="true" /> {showNotes ? 'Ocultar notas' : 'Mostrar notas'}
          </Button>
          <Button variant="ghost" onClick={exit}>
            <LogOut size={18} aria-hidden="true" /> Sair da apresentação
          </Button>
        </div>
      </div>
    </div>
  );
}
