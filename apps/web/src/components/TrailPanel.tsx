import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Button } from './Button';
import { Drawer } from './Drawer';
import { LatticeLoader } from './LatticeLoader';
import { useToast } from './Toast';
import { TesteEntendimento } from './TesteEntendimento';
import { questoesDoModulo } from '@gcanvas/shared';

interface TrailPanelProps {
  moduloId: string;
  isOpen: boolean;
  onClose: () => void;
}

const ETAPA_TESTE = 'Teste seu entendimento';

interface Trail {
  modulo: string;
  steps: { title: string; content: string }[];
  progresso?: number;
}

/** Trilha de aprendizado do módulo, em etapas. O progresso é salvo a cada passo. */
export function TrailPanel({ moduloId, isOpen, onClose }: TrailPanelProps) {
  const toast = useToast();
  const [trail, setTrail] = useState<Trail | null>(null);
  const [failed, setFailed] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const questoes = questoesDoModulo(moduloId);

  const load = () => {
    setFailed(false);
    api
      .get(`/trails/${moduloId}`)
      .then((res) => {
        const dados: Trail = res.data;
        const steps = questoes.length > 0 ? [...dados.steps, { title: ETAPA_TESTE, content: '' }] : dados.steps;
        setTrail({ ...dados, steps });
        const saved = dados.progresso || 0;
        const step = Math.min(Math.floor(saved / (100 / steps.length)), steps.length - 1);
        setCurrentStep(Math.max(0, step));
      })
      .catch(() => setFailed(true));
  };

  useEffect(() => {
    if (isOpen && moduloId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, moduloId]);

  const save = async (progresso: number) => {
    try {
      await api.put(`/trails/${moduloId}/progress`, { progresso });
    } catch {
      toast.show({ kind: 'error', text: 'Não foi possível salvar o progresso da trilha. Sua leitura continua aqui; avance de novo.' });
    }
  };

  const last = trail ? currentStep === trail.steps.length - 1 : false;

  const handleNext = async () => {
    if (!trail) return;
    if (!last) {
      const next = currentStep + 1;
      setCurrentStep(next);
      void save(Math.round((next / trail.steps.length) * 100));
    } else {
      await save(100);
      onClose();
    }
  };

  const step = trail?.steps[currentStep];

  return (
    <Drawer
      open={isOpen}
      onClose={onClose}
      title={trail ? `Trilha: ${trail.modulo}` : 'Trilha'}
      footer={
        trail && (
          <>
            <Button onClick={() => setCurrentStep((s) => Math.max(0, s - 1))} disabled={currentStep === 0}>Anterior</Button>
            <Button variant="primary" onClick={handleNext}>{last ? 'Concluir trilha' : 'Próxima etapa'}</Button>
          </>
        )
      }
    >
      {failed && (
        <div className="notice notice--error" role="alert">
          <div className="notice__body">
            <p className="notice__title">Não foi possível carregar a trilha.</p>
            <p>A conexão pode ter caído. Tente de novo.</p>
          </div>
          <Button size="sm" onClick={load}>Tentar de novo</Button>
        </div>
      )}
      {!failed && !trail && (
        <p><LatticeLoader size={20} label="Carregando a trilha…" /> Carregando a trilha…</p>
      )}
      {trail && step && (
        <div className="trail">
          <p className="muted">
            Etapa <span className="num">{currentStep + 1}</span> de <span className="num">{trail.steps.length}</span>
          </p>
          <h3 className="trail__title">{step.title}</h3>
          {step.title === ETAPA_TESTE ? (
            <TesteEntendimento moduloId={moduloId} questoes={questoes} />
          ) : (
            <div className="trail__content">{step.content}</div>
          )}
        </div>
      )}
    </Drawer>
  );
}
