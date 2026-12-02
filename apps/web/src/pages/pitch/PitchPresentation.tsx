import { useEffect, useState, useCallback, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, LogOut, Pause, Play, RotateCcw, StickyNote } from 'lucide-react';
import { formatoPitch } from '@gcanvas/shared';
import { api } from '../../lib/api';
import { routes } from '../../lib/routes';
import { Button, buttonClass } from '../../components/Button';
import { LatticeLoader } from '../../components/LatticeLoader';
import { Notice } from '../../components/Notice';

interface Slide {
  numero: number;
  titulo: string;
  bullets?: string[];
  notas?: string;
}

const mmss = (seg: number) => `${String(Math.floor(seg / 60)).padStart(2, '0')}:${String(seg % 60).padStart(2, '0')}`;

/**
 * Apresentação em tela cheia. Setas e espaço avançam, N mostra as notas, P pausa o
 * cronômetro, R reinicia o ensaio, Esc sai. O cronômetro mostra o tempo total contra o tempo-alvo do
 * formato e o tempo no slide contra a média por slide.
 */
export function PitchPresentation() {
  const { id, pitchId } = useParams<{ id: string; pitchId: string }>();
  const navigate = useNavigate();

  const [slides, setSlides] = useState<Slide[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [index, setIndex] = useState(0);
  const [showNotes, setShowNotes] = useState(false);
  const [duracaoMin, setDuracaoMin] = useState<number | null>(null);
  const [perguntas, setPerguntas] = useState<string[]>([]);
  // Cronômetro de ensaio: segundos no total e em cada slide.
  const [total, setTotal] = useState(0);
  const [noSlide, setNoSlide] = useState<number[]>([]);
  const [pausado, setPausado] = useState(false);
  const indexRef = useRef(0);
  indexRef.current = index;

  useEffect(() => {
    api
      .get(`/pitch/${pitchId}`)
      .then((res) => {
        const c = res.data?.conteudo ?? {};
        const lista: Slide[] = c.slides ?? [];
        setSlides(lista);
        setNoSlide(lista.map(() => 0));
        setPerguntas(Array.isArray(c.perguntasBanca) ? c.perguntasBanca : []);
        const f = formatoPitch(c.formatoId ?? res.data?.formato);
        setDuracaoMin(typeof c.duracaoMin === 'number' ? c.duracaoMin : f?.duracaoMin ?? null);
      })
      .catch(() => setFailed(true));
  }, [pitchId]);

  useEffect(() => {
    if (!slides || slides.length === 0 || pausado) return;
    const t = window.setInterval(() => {
      setTotal((v) => v + 1);
      setNoSlide((arr) => arr.map((v, i) => (i === indexRef.current ? v + 1 : v)));
    }, 1000);
    return () => window.clearInterval(t);
  }, [slides, pausado]);

  const reiniciar = useCallback(() => {
    setTotal(0);
    setNoSlide((arr) => arr.map(() => 0));
    setIndex(0);
    setPausado(false);
  }, []);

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
      else if (e.key === 'p' || e.key === 'P') setPausado((v) => !v);
      else if (e.key === 'r' || e.key === 'R') reiniciar();
      else if (e.key === 'Escape') exit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [slides, exit, reiniciar]);

  if (failed) {
    return (
      <div className="app panel-theme deck">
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
      <div className="app panel-theme deck">
        <div className="deck__stage" role="status"><LatticeLoader size={40} label="Abrindo a apresentação…" /></div>
      </div>
    );
  }
  if (slides.length === 0) {
    return (
      <div className="app panel-theme deck">
        <div className="deck__stage">
          <Notice kind="warn" title="Este pitch não tem slides." action={<Link to={routes.pitch(id!)} className={buttonClass('primary')}>Voltar ao pitch</Link>}>
            Gere o pitch de novo na página Pitch.
          </Notice>
        </div>
      </div>
    );
  }

  const slide = slides[index];
  const alvoTotal = duracaoMin ? duracaoMin * 60 : null;
  const alvoSlide = alvoTotal ? Math.round(alvoTotal / slides.length) : null;
  const estourouTotal = alvoTotal !== null && total > alvoTotal;
  const estourouSlide = alvoSlide !== null && (noSlide[index] ?? 0) > alvoSlide * 1.25;
  const ultimo = index === slides.length - 1;

  return (
    <div className="app panel-theme deck" role="region" aria-label="Apresentação do pitch">
      <div className="deck__bar">
        <img className="dashboard-brand" src="/img/lotransp1.png" alt="GCanvas" width={2172} height={724} />
        <span className="deck__tempo" aria-label={`Cronômetro do ensaio: ${mmss(total)}${alvoTotal ? ` de ${mmss(alvoTotal)}` : ''}${pausado ? ', pausado' : ''}`}>
          <span className={`num${estourouTotal ? ' deck__tempo--estourou' : ''}`}>{mmss(total)}</span>
          {alvoTotal && <span className="muted"> / {mmss(alvoTotal)}</span>}
          {alvoSlide && (
            <span className={`deck__tempo-slide${estourouSlide ? ' deck__tempo--estourou' : ''}`}>
              {' '}· neste slide <span className="num">{mmss(noSlide[index] ?? 0)}</span> (média <span className="num">{mmss(alvoSlide)}</span>)
            </span>
          )}
          {pausado && <span className="deck__pausado"> · pausado</span>}
        </span>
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
            <p><strong>Roteiro de fala</strong></p>
            <p>{slide.notas || 'Este slide não tem roteiro.'}</p>
            {ultimo && perguntas.length > 0 && (
              <>
                <p><strong>Depois da apresentação: perguntas prováveis da banca</strong></p>
                <ol>{perguntas.map((q) => <li key={q}>{q}</li>)}</ol>
              </>
            )}
            {ultimo && alvoTotal && (
              <p className="muted">
                Tempo do ensaio até aqui: {mmss(total)} de {mmss(alvoTotal)}
                {estourouTotal ? '. Passou do tempo: corte o que for menos importante.' : '.'}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="deck__controls">
        <p className="deck__keys">Setas ou espaço mudam de slide. N mostra o roteiro. P pausa o cronômetro, R reinicia o ensaio. Esc sai.</p>
        <div className="cluster">
          <Button onClick={() => setIndex((i) => Math.max(i - 1, 0))} disabled={index === 0}>
            <ArrowLeft size={18} aria-hidden="true" /> Slide anterior
          </Button>
          <Button variant="primary" onClick={() => setIndex((i) => Math.min(i + 1, slides.length - 1))} disabled={index === slides.length - 1}>
            Próximo slide <ArrowRight size={18} aria-hidden="true" />
          </Button>
          <Button onClick={() => setShowNotes((s) => !s)} aria-pressed={showNotes} aria-controls={showNotes ? "notas" : undefined}>
            <StickyNote size={18} aria-hidden="true" /> {showNotes ? 'Ocultar roteiro' : 'Mostrar roteiro'}
          </Button>
          <Button onClick={() => setPausado((v) => !v)} aria-pressed={pausado}>
            {pausado ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />} {pausado ? 'Continuar' : 'Pausar'}
          </Button>
          <Button onClick={reiniciar}>
            <RotateCcw size={18} aria-hidden="true" /> Reiniciar ensaio
          </Button>
          <Button variant="ghost" onClick={exit}>
            <LogOut size={18} aria-hidden="true" /> Sair da apresentação
          </Button>
        </div>
      </div>
    </div>
  );
}
