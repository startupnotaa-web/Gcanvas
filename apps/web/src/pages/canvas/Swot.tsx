import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { useProjectStore } from '../../store/useProjectStore';
import { SwotGrid } from '../../components/SwotGrid';
import { Button } from '../../components/Button';
import { api } from '../../lib/api';

export function Swot() {
  const { id } = useParams<{ id: string }>();
  const store = useProjectStore();
  const moduloId = 'swot';
  const [tows, setTows] = useState<any>(null);
  const [loadingTows, setLoadingTows] = useState(false);

  const storeProjectId = store.projectId;
  const loadProject = store.loadProject;
  const loadError = store.loadError;

  useEffect(() => {
    if (id && storeProjectId !== id && !loadError) {
      loadProject(id);
    }
  }, [id, storeProjectId, loadProject, loadError]);

  const campos = store.modules[moduloId]?.campos || {};

  const handleUpdate = (field: string, value: string) => {
    store.updateField(moduloId, field, value, 4);
  };

  const handleSocratic = (field: string) => {
    alert(`Mock Socrática para o campo: ${field}`);
  };

  const handleCruzar = async () => {
    setLoadingTows(true);
    try {
      const res = await api.post(`/projects/${id}/modules/swap/tows`, { campos });
      setTows(res.data.estrategias);
    } catch (e) {
      console.error(e);
      alert('Erro ao cruzar matriz TOWS');
    } finally {
      setLoadingTows(false);
    }
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId={moduloId}
      moduleName="Avaliação Estratégica"
      icon="⊕"
      color="#FF4D6D"
      framework="Análise FOFA → Matriz TOWS"
      bannerText="A FOFA sozinha é inventário. O valor está no cruzamento: como usar forças para capturar oportunidades e como corrigir fraquezas antes que as ameaças as explorem."
      prevModule={{ id: 'ideario', name: 'Ideário Estratégico' }}
      nextModule={{ id: 'inovacao', name: 'Gestão da Inovação' }}
    >
      <SwotGrid>
        <Field
          label="Forças (interno, positivo)"
          hint="O que você faz melhor que os concorrentes? Pré-requisito de mercado não é força."
          rows={4}
          value={campos.forcas || ''}
          onChange={(val) => handleUpdate('forcas', val)}
          onSocraticAi={() => handleSocratic('forcas')}
        />
        <Field
          label="Fraquezas (interno, negativo)"
          hint="O que impede diretamente a entrega da oferta de valor?"
          rows={4}
          value={campos.fraquezas || ''}
          onChange={(val) => handleUpdate('fraquezas', val)}
          onSocraticAi={() => handleSocratic('fraquezas')}
        />
        <Field
          label="Oportunidades (externo, positivo)"
          hint="Mudanças no ambiente que você pode capturar."
          rows={4}
          value={campos.oportunidades || ''}
          onChange={(val) => handleUpdate('oportunidades', val)}
          onSocraticAi={() => handleSocratic('oportunidades')}
        />
        <Field
          label="Ameaças (externo, negativo)"
          hint="O que pode inviabilizar o negócio e não está sob seu controle."
          rows={4}
          value={campos.ameacas || ''}
          onChange={(val) => handleUpdate('ameacas', val)}
          onSocraticAi={() => handleSocratic('ameacas')}
        />
      </SwotGrid>

      <div style={{ marginTop: '32px', borderTop: '1px solid var(--border-1)', paddingTop: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ margin: 0, color: '#FF4D6D' }}>Cruzamento TOWS</h3>
          <Button className="primary" onClick={handleCruzar} disabled={loadingTows}>
            {loadingTows ? 'Cruzando...' : '◈ Cruzar FOFA'}
          </Button>
        </div>

        {tows && (
          <div style={{ 
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px',
            backgroundColor: 'rgba(255, 77, 109, 0.05)',
            padding: '16px',
            border: '1px solid rgba(255, 77, 109, 0.2)',
            clipPath: 'polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)'
          }}>
            <div>
              <strong style={{ display: 'block', fontSize: '10px', color: '#FF4D6D', marginBottom: '4px' }}>Estratégia FO (Forças + Oportunidades)</strong>
              <div style={{ fontSize: '12px' }}>{tows.fo}</div>
            </div>
            <div>
              <strong style={{ display: 'block', fontSize: '10px', color: '#FF4D6D', marginBottom: '4px' }}>Estratégia FA (Forças + Ameaças)</strong>
              <div style={{ fontSize: '12px' }}>{tows.fa}</div>
            </div>
            <div>
              <strong style={{ display: 'block', fontSize: '10px', color: '#FF4D6D', marginBottom: '4px' }}>Estratégia DO (Fraquezas + Oportunidades)</strong>
              <div style={{ fontSize: '12px' }}>{tows.do}</div>
            </div>
            <div>
              <strong style={{ display: 'block', fontSize: '10px', color: '#FF4D6D', marginBottom: '4px' }}>Estratégia DA (Fraquezas + Ameaças)</strong>
              <div style={{ fontSize: '12px' }}>{tows.da}</div>
            </div>
          </div>
        )}
      </div>
    </ModuleLayout>
  );
}
