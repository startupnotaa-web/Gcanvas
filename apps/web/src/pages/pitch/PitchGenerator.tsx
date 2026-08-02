import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { ProgressHex } from '../../components/ProgressHex';
import { api } from '../../lib/api';

interface PitchFormat {
  id: string;
  nome: string;
  slidesCount: number;
  quandoUsar: string;
  estrutura: any[];
}

export function PitchGenerator() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [formats, setFormats] = useState<PitchFormat[]>([]);
  const [selectedFormat, setSelectedFormat] = useState<string>('sequoia');
  const [loading, setLoading] = useState(false);
  const [pitch, setPitch] = useState<any>(null);

  useEffect(() => {
    // Fetch formats
    api.get('/pitch/formats').then(res => setFormats(res.data)).catch(() => {});
    // Fetch latest pitch if exists
    api.get(`/projects/${id}/pitch`).then(res => {
      if (res.data && res.data.length > 0) {
        setPitch(res.data[0]);
        setSelectedFormat(res.data[0].formato.toLowerCase());
      }
    }).catch(() => {});
  }, [id]);

  const handleGenerate = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await api.post(`/projects/${id}/pitch`, { formatId: selectedFormat });
      setPitch(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="pitch"
      moduleName="Gerador de Pitch Deck"
      icon="▷"
      color="#E2FF00"
      framework="Pitch Deck (6 formatos)"
      bannerText="O pitch deck não serve para levantar dinheiro na hora. Ele serve para conseguir a próxima reunião. A IA analisou todos os seus módulos e gerou uma narrativa coesa para investidores."
    >
      <Card style={{ padding: '24px', marginBottom: '24px' }}>
        <h3 style={{ margin: '0 0 16px 0', color: 'var(--text-1)' }}>1. Escolha o Formato</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
          {formats.map(fmt => (
            <div 
              key={fmt.id} 
              onClick={() => setSelectedFormat(fmt.id)}
              style={{ 
                border: `1px solid ${selectedFormat === fmt.id ? '#E2FF00' : 'var(--border-1)'}`, 
                background: selectedFormat === fmt.id ? 'rgba(226,255,0,0.05)' : 'var(--su)',
                padding: '16px', 
                cursor: 'pointer',
                clipPath: 'polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)'
              }}
            >
              <h4 style={{ margin: '0 0 8px 0', color: selectedFormat === fmt.id ? '#E2FF00' : 'var(--text-1)' }}>{fmt.nome}</h4>
              <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-3)' }}>{fmt.slidesCount} slides</p>
              <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: 'var(--text-2)' }}>{fmt.quandoUsar}</p>
            </div>
          ))}
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
          <Button onClick={handleGenerate} disabled={loading} style={{ background: '#E2FF00', color: '#000', fontWeight: 'bold' }}>
            {loading ? 'Gerando com IA...' : (pitch ? 'Regerar Pitch Deck' : 'Gerar Pitch Deck')}
          </Button>
        </div>
      </Card>

      {pitch && pitch.conteudo && (
        <>
          <Card style={{ padding: '24px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', gap: '32px' }}>
              <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <ProgressHex progress={pitch.conteudo.score} size={80} color="#E2FF00" />
                <span style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '8px' }}>Pitch Score</span>
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: '0 0 8px 0', color: 'var(--text-1)' }}>Elevator Pitch</h3>
                <p style={{ color: 'var(--text-2)', fontSize: '14px', lineHeight: 1.5, fontStyle: 'italic' }}>
                  "{pitch.conteudo.elevatorPitch}"
                </p>
                <div style={{ marginTop: '16px', display: 'flex', gap: '24px' }}>
                  {Object.entries(pitch.conteudo.dimensoes).map(([k, v]) => (
                    <div key={k} style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-3)', marginBottom: '4px', textTransform: 'capitalize' }}>
                        <span>{k}</span>
                        <span>{v as number}%</span>
                      </div>
                      <div style={{ width: '100%', height: '4px', background: 'var(--su)' }}>
                        <div style={{ width: `${v}%`, height: '100%', background: '#E2FF00' }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {pitch.conteudo.slidesGap && pitch.conteudo.slidesGap.length > 0 && (
              <div style={{ marginTop: '24px', padding: '16px', background: 'rgba(245,166,35,0.1)', borderLeft: '3px solid #f5a623' }}>
                <h4 style={{ margin: '0 0 8px 0', color: '#f5a623', fontSize: '12px', textTransform: 'uppercase' }}>Críticas da IA (Gaps)</h4>
                <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--text-2)', fontSize: '13px' }}>
                  {pitch.conteudo.slidesGap.map((gap: string, i: number) => <li key={i}>{gap}</li>)}
                </ul>
              </div>
            )}
          </Card>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, color: 'var(--text-1)' }}>Slides Gerados</h3>
            <Button onClick={() => navigate(`/app/projeto/${id}/pitch/${pitch.id}/apresentar`)} style={{ background: '#E2FF00', color: '#000' }}>
              ▶ Modo Apresentação
            </Button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {pitch.conteudo.slides.map((slide: any) => (
              <Card key={slide.numero} style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
                <div style={{ fontSize: '10px', color: 'var(--text-3)', marginBottom: '8px' }}>SLIDE {slide.numero}</div>
                <h4 style={{ margin: '0 0 16px 0', color: 'var(--text-1)', fontSize: '18px' }}>{slide.titulo}</h4>
                <ul style={{ margin: '0 0 24px 0', paddingLeft: '20px', color: 'var(--text-2)', fontSize: '14px', flex: 1 }}>
                  {slide.bullets.map((b: string, i: number) => <li key={i} style={{ marginBottom: '8px' }}>{b}</li>)}
                </ul>
                
                <div style={{ borderTop: '1px solid var(--border-1)', paddingTop: '16px', marginTop: 'auto' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-3)', marginBottom: '4px' }}>Notas do Apresentador:</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-2)' }}>{slide.notas}</div>
                  
                  {slide.critica && (
                    <div style={{ marginTop: '12px', padding: '8px', background: 'rgba(255,74,74,0.1)', color: '#ff4a4a', fontSize: '11px' }}>
                      <strong>Dica IA:</strong> {slide.critica}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

    </ModuleLayout>
  );
}
