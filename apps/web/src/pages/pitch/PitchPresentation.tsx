import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

export function PitchPresentation() {
  const { id, pitchId } = useParams<{ id: string, pitchId: string }>();
  const navigate = useNavigate();
  
  const [pitch, setPitch] = useState<any>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [showNotes, setShowNotes] = useState(false);

  useEffect(() => {
    // Fetch specific pitch
    axios.get(`/api/pitch/${pitchId}`, { withCredentials: true }).then(res => {
      setPitch(res.data);
    }).catch(err => {
      console.error(err);
      navigate(`/app/projeto/${id}/pitch`);
    });
  }, [pitchId, id, navigate]);

  // Request fullscreen on mount, exit on unmount
  useEffect(() => {
    const el = document.documentElement;
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
    return () => {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!pitch || !pitch.conteudo || !pitch.conteudo.slides) return;
    
    const slides = pitch.conteudo.slides;
    
    if (e.key === 'ArrowRight' || e.key === ' ') {
      setCurrentSlideIndex(prev => Math.min(prev + 1, slides.length - 1));
    } else if (e.key === 'ArrowLeft') {
      setCurrentSlideIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'n' || e.key === 'N') {
      setShowNotes(prev => !prev);
    } else if (e.key === 'Escape') {
      navigate(`/app/projeto/${id}/pitch`);
    }
  }, [pitch, id, navigate]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (!pitch || !pitch.conteudo || !pitch.conteudo.slides) {
    return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#000', color: '#fff' }}>Carregando...</div>;
  }

  const slides = pitch.conteudo.slides;
  const slide = slides[currentSlideIndex];

  return (
    <div style={{ 
      height: '100vh', 
      width: '100vw', 
      background: '#0a0a0a', 
      color: '#ffffff', 
      display: 'flex', 
      flexDirection: 'column',
      position: 'fixed',
      top: 0,
      left: 0,
      zIndex: 9999
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '32px 64px' }}>
        <div style={{ fontSize: '24px', fontWeight: 'bold', letterSpacing: '2px' }}>G-CANVAS</div>
        <div style={{ fontSize: '14px', color: '#666' }}>
          SLIDE {slide.numero} DE {slides.length}
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 15%', maxWidth: '1400px', margin: '0 auto', width: '100%' }}>
        <h1 style={{ fontSize: '64px', marginBottom: '64px', fontWeight: 300 }}>{slide.titulo}</h1>
        
        <ul style={{ listStyleType: 'none', padding: 0, margin: 0, fontSize: '32px', lineHeight: 1.6, color: '#ccc' }}>
          {slide.bullets.map((b: string, i: number) => (
            <li key={i} style={{ marginBottom: '24px', display: 'flex', alignItems: 'flex-start' }}>
              <span style={{ color: '#E2FF00', marginRight: '24px' }}>—</span>
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Footer / Notes */}
      <div style={{ padding: '32px 64px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div style={{ color: '#444', fontSize: '12px' }}>
          Use as setas para navegar. Aperte 'N' para {showNotes ? 'ocultar' : 'mostrar'} notas. ESC para sair.
        </div>
        
        {showNotes && (
          <div style={{ 
            background: 'rgba(255,255,255,0.1)', 
            padding: '24px', 
            maxWidth: '500px',
            borderLeft: '4px solid #E2FF00',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{ fontSize: '12px', color: '#E2FF00', textTransform: 'uppercase', marginBottom: '8px' }}>Notas do Apresentador</div>
            <div style={{ fontSize: '16px', lineHeight: 1.5 }}>{slide.notas}</div>
          </div>
        )}
      </div>
    </div>
  );
}
