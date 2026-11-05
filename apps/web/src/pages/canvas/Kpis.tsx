import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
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
  const kpiList = Array.isArray(campos.kpiList) ? campos.kpiList : [];

  const handleUpdate = (field: string, value: any) => {
    store.updateField(moduloId, field, value, 1);
  };

  const handleAddKpi = () => {
    const newKpi = { nome: '', formula: '', frequencia: 'Mensal', meta: '' };
    handleUpdate('kpiList', [...kpiList, newKpi]);
  };

  const handleUpdateKpi = (index: number, key: string, value: string) => {
    const newList = [...kpiList];
    newList[index] = { ...newList[index], [key]: value };
    handleUpdate('kpiList', newList);
  };

  const handleRemoveKpi = (index: number) => {
    const newList = [...kpiList];
    newList.splice(index, 1);
    handleUpdate('kpiList', newList);
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId={moduloId}
      moduleName="KPIs"
      icon="▣"
      color="#FFD166"
      framework="Métricas Acionáveis"
      bannerText="Métrica de vaidade sobe sempre e não informa decisão. Métrica acionável muda de acordo com o que você faz. Defina os indicadores reais da operação."
      prevModule={{ id: 'gerenciais', name: 'Ações Gerenciais' }}
      nextModule={{ id: 'canvas', name: 'Pitch do Modelo' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h3 style={{ margin: 0, color: 'var(--text-1)' }}>Seus Indicadores Chave</h3>
        <button 
          onClick={handleAddKpi}
          style={{
            background: 'var(--surface-2)',
            border: '1px solid var(--border-2)',
            color: 'var(--text-1)',
            padding: '6px 12px',
            cursor: 'pointer',
            fontSize: '12px'
          }}
        >
          + Adicionar KPI
        </button>
      </div>

      {kpiList.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-3)', border: '1px dashed var(--border-1)' }}>
          Nenhum KPI definido ainda.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {kpiList.map((kpi, idx) => (
            <div key={idx} style={{ 
              padding: '16px', 
              border: '1px solid var(--border-1)',
              background: 'var(--surface-1)',
              position: 'relative'
            }}>
              <button 
                onClick={() => handleRemoveKpi(idx)}
                style={{
                  position: 'absolute',
                  top: '8px',
                  right: '8px',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-3)',
                  cursor: 'pointer',
                  fontSize: '16px'
                }}
                title="Remover KPI"
              >
                &times;
              </button>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-2)' }}>Nome do KPI</label>
                  <input 
                    type="text" 
                    value={kpi.nome} 
                    onChange={(e) => handleUpdateKpi(idx, 'nome', e.target.value)}
                    placeholder="Ex: Custo de Aquisição (CAC)"
                    style={{ background: 'transparent', border: '1px solid var(--border-2)', color: 'var(--text-1)', padding: '8px' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-2)' }}>Meta Atual</label>
                  <input 
                    type="text" 
                    value={kpi.meta} 
                    onChange={(e) => handleUpdateKpi(idx, 'meta', e.target.value)}
                    placeholder="Ex: < R$ 150"
                    style={{ background: 'transparent', border: '1px solid var(--border-2)', color: 'var(--text-1)', padding: '8px' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-2)' }}>Fórmula / Como calcula</label>
                  <input 
                    type="text" 
                    value={kpi.formula} 
                    onChange={(e) => handleUpdateKpi(idx, 'formula', e.target.value)}
                    placeholder="Despesas de vendas / Novos clientes"
                    style={{ background: 'transparent', border: '1px solid var(--border-2)', color: 'var(--text-1)', padding: '8px' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-2)' }}>Frequência</label>
                  <select 
                    value={kpi.frequencia} 
                    onChange={(e) => handleUpdateKpi(idx, 'frequencia', e.target.value)}
                    style={{ background: 'transparent', border: '1px solid var(--border-2)', color: 'var(--text-1)', padding: '8px' }}
                  >
                    <option value="Diário">Diário</option>
                    <option value="Semanal">Semanal</option>
                    <option value="Mensal">Mensal</option>
                    <option value="Trimestral">Trimestral</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </ModuleLayout>
  );
}
