import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { useProjectStore } from '../../store/useProjectStore';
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

  const isPending = (field: string) => !!campos[`${field}_pendente`];
  
  const handleMarkPending = (field: string) => {
    handleUpdate(`${field}_pendente`, String(!isPending(field)));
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
      <div style={{ marginBottom: '32px' }}>
        <h3 style={{ marginBottom: '16px', color: 'var(--text-1)', fontSize: '18px' }}>Fatores Internos</h3>
        <Field
          label="O que a sua empresa faz muito bem e melhor que a concorrência?"
          hint="Quais são os seus pontos fortes internos? Podem ser talentos do time, uma tecnologia própria ou uma base de clientes fiel."
          example="Temos um time técnico muito sênior e nossa tecnologia de IA já está treinada e rodando."
          deepen="Os seus clientes concordam que essas são as suas forças ou é apenas uma percepção sua?"
          value={campos.forcas || ''}
          onChange={(val) => handleUpdate('forcas', val)}
          onSocraticAi={() => handleSocratic('forcas')}
          isPending={isPending('forcas')}
          onMarkPending={() => handleMarkPending('forcas')}
        />
        <Field
          label="Onde a sua empresa tem mais dificuldade hoje?"
          hint="Seja brutalmente honesto: o que falta na sua equipe, na sua estrutura ou no seu produto? Onde vocês perdem para os concorrentes?"
          example="Não temos ninguém com experiência em vendas B2B (para empresas) no time fundador."
          deepen="Qual dessas fraquezas é a mais perigosa e pode matar o seu negócio nos próximos 6 meses?"
          value={campos.fraquezas || ''}
          onChange={(val) => handleUpdate('fraquezas', val)}
          onSocraticAi={() => handleSocratic('fraquezas')}
          isPending={isPending('fraquezas')}
          onMarkPending={() => handleMarkPending('fraquezas')}
        />
      </div>

      <div style={{ marginBottom: '32px' }}>
        <h3 style={{ marginBottom: '16px', color: 'var(--text-1)', fontSize: '18px' }}>Fatores Externos</h3>
        <Field
          label="Quais situações externas você pode aproveitar para crescer?"
          hint="Existem novas leis, mudanças culturais ou tecnologias emergentes que facilitam a venda do seu produto?"
          example="A nova regulação ambiental obriga as empresas a declararem suas emissões, gerando urgência pelo nosso software."
          deepen="As oportunidades são tendências reais ou você está sendo excessivamente otimista?"
          value={campos.oportunidades || ''}
          onChange={(val) => handleUpdate('oportunidades', val)}
          onSocraticAi={() => handleSocratic('oportunidades')}
          isPending={isPending('oportunidades')}
          onMarkPending={() => handleMarkPending('oportunidades')}
        />
        <Field
          label="O que acontece lá fora que pode destruir o seu negócio?"
          hint="Quais os maiores riscos externos? Concorrentes maiores, crises econômicas ou mudanças de regras nas plataformas que você usa."
          example="Nossa empresa depende 100% de tráfego do Instagram. Se o algoritmo mudar, nossas vendas caem a zero."
          deepen="Se um concorrente gigante copiar a sua ideia amanhã, qual é a sua barreira de defesa?"
          value={campos.ameacas || ''}
          onChange={(val) => handleUpdate('ameacas', val)}
          onSocraticAi={() => handleSocratic('ameacas')}
          isPending={isPending('ameacas')}
          onMarkPending={() => handleMarkPending('ameacas')}
        />
      </div>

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
