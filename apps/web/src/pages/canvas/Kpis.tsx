import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { useProjectStore } from '../../store/useProjectStore';

export function Kpis() {
  const { id } = useParams<{ id: string }>();
  const store = useProjectStore();
  const moduloId = 'kpi';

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

  const extractNumber = (text: string) => {
    if (!text) return 0;
    const match = text.match(/\d+(\.\d+)?/);
    return match ? parseFloat(match[0]) : 0;
  };

  const inv = extractNumber(campos.investimentos);
  const fatur = extractNumber(campos.faturamento);
  const lucro = extractNumber(campos.lucro);
  const custosFixos = extractNumber(campos.custos); // Simplificando

  const margem = fatur > 0 ? ((lucro / fatur) * 100).toFixed(2) : '0.00';
  const payback = lucro > 0 ? (inv / lucro).toFixed(1) : '∞';
  const pe = lucro > 0 ? (custosFixos / (lucro / fatur)).toFixed(0) : '0';

  const showPanel = inv > 0 || fatur > 0 || lucro > 0;

  return (
    <ModuleLayout
      projectId={id!}
      moduleId={moduloId}
      moduleName="KPIs"
      icon="▣"
      color="#FFD166"
      framework="Unit Economics + Ponto de Equilíbrio"
      bannerText="Métrica de vaidade sobe sempre e não informa decisão. Métrica acionável muda de acordo com o que você faz. Prefira as segundas."
      prevModule={{ id: 'gerenciais', name: 'Ações Gerenciais' }}
      nextModule={{ id: 'canvas', name: 'Pitch do Modelo' }}
    >
      <Field
        label="Investimentos"
        hint="Capital necessário e em que será aplicado. Cotações reais, não estimativas otimistas."
        rows={3}
        value={campos.investimentos || ''}
        onChange={(val) => handleUpdate('investimentos', val)}
        onSocraticAi={() => handleSocratic('investimentos')}
      />
      <Field
        label="Estrutura de Custos"
        hint="Separe fixos de variáveis. Qual o custo por unidade entregue?"
        rows={3}
        value={campos.custos || ''}
        onChange={(val) => handleUpdate('custos', val)}
        onSocraticAi={() => handleSocratic('custos')}
      />
      <Field
        label="Faturamento Projetado"
        hint="Projeção com a premissa explícita. De onde vem o número de vendas?"
        rows={3}
        value={campos.faturamento || ''}
        onChange={(val) => handleUpdate('faturamento', val)}
        onSocraticAi={() => handleSocratic('faturamento')}
      />
      <Field
        label="Margem e Lucro"
        hint="Margem de contribuição, ponto de equilíbrio e prazo de payback."
        rows={3}
        value={campos.lucro || ''}
        onChange={(val) => handleUpdate('lucro', val)}
        onSocraticAi={() => handleSocratic('lucro')}
      />

      {showPanel && (
        <div style={{
          marginTop: '32px',
          padding: '24px',
          backgroundColor: 'rgba(255, 209, 102, 0.05)',
          border: '1px solid rgba(255, 209, 102, 0.2)',
          clipPath: 'polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)'
        }}>
          <h3 style={{ margin: '0 0 16px 0', color: '#FFD166' }}>Cálculos Automáticos</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-3)' }}>Margem de Contrib.</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#FFD166' }}>{margem}%</div>
            </div>
            <div>
              <div style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-3)' }}>Ponto Equilíbrio (R$)</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#FFD166' }}>{pe}</div>
            </div>
            <div>
              <div style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-3)' }}>Payback Estimado</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#FFD166' }}>{payback} meses</div>
            </div>
          </div>
        </div>
      )}
    </ModuleLayout>
  );
}
