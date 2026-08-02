import React, { useEffect, useState } from 'react';
import { Button } from './Button';
import { api } from '../lib/api';

interface TrailPanelProps {
  moduloId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function TrailPanel({ moduloId, isOpen, onClose }: TrailPanelProps) {
  const [trail, setTrail] = useState<any>(null);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (isOpen && moduloId) {
      api.get(`/trails/${moduloId}`).then(res => {
        setTrail(res.data);
        const savedProgress = res.data.progresso || 0;
        // calculate step from progress (e.g., 20% per step for 5 steps)
        const step = Math.min(Math.floor(savedProgress / (100 / res.data.steps.length)), res.data.steps.length - 1);
        setCurrentStep(Math.max(0, step));
      }).catch(console.error);
    }
  }, [isOpen, moduloId]);

  if (!isOpen) return null;
  if (!trail) return <div style={panelStyle}>Carregando...</div>;

  const handleNext = async () => {
    if (currentStep < trail.steps.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      const newProgress = Math.round((nextStep / trail.steps.length) * 100);
      await api.put(`/trails/${moduloId}/progress`, { progresso: newProgress });
    } else {
      await api.put(`/trails/${moduloId}/progress`, { progresso: 100 });
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const stepData = trail.steps[currentStep];

  return (
    <>
      <div style={overlayStyle} onClick={onClose} />
      <div style={panelStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '18px', color: 'var(--text-1)' }}>{trail.modulo} - Trilha</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '16px', cursor: 'pointer' }}>✕</button>
        </div>
        
        <div style={{ flex: 1, overflowY: 'auto', marginBottom: '24px' }}>
          <div style={{ fontSize: '10px', color: 'var(--text-3)', marginBottom: '8px', textTransform: 'uppercase' }}>
            Etapa {currentStep + 1} de {trail.steps.length}
          </div>
          <h3 style={{ fontSize: '16px', marginBottom: '16px' }}>{stepData.title}</h3>
          <div style={{ lineHeight: '1.6', fontSize: '12px', whiteSpace: 'pre-wrap' }}>
            {stepData.content}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-1)', paddingTop: '16px' }}>
          <Button variant="ghost" onClick={handlePrev} disabled={currentStep === 0}>
            Anterior
          </Button>
          <Button variant="primary" onClick={handleNext}>
            {currentStep === trail.steps.length - 1 ? 'Concluir' : 'Próximo'}
          </Button>
        </div>
      </div>
    </>
  );
}

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0, left: 0, right: 0, bottom: 0,
  backgroundColor: 'rgba(0,0,0,0.5)',
  zIndex: 999
};

const panelStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0, right: 0, bottom: 0,
  width: '460px',
  backgroundColor: 'var(--su)',
  borderLeft: '1px solid var(--border-1)',
  zIndex: 1000,
  padding: '24px',
  display: 'flex',
  flexDirection: 'column',
  boxShadow: '-4px 0 24px rgba(0,0,0,0.5)',
  animation: 'slideIn 0.3s ease-out forwards'
};
