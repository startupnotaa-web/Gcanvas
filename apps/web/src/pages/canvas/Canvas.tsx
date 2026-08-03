import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { routes } from '../../lib/routes';
import { ModuleLayout } from '../../components/ModuleLayout';
import { useProjectStore } from '../../store/useProjectStore';
import { Button } from '../../components/Button';
import { api } from '../../lib/api';
import { Card } from '../../components/Card';
import { ProgressHex } from '../../components/ProgressHex';

export function Canvas() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const store = useProjectStore();
  const moduloId = 'canvas';
  const [sintese, setSintese] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const storeProjectId = store.projectId;
  const loadProject = store.loadProject;
  const loadError = store.loadError;

  useEffect(() => {
    if (id && storeProjectId !== id && !loadError) {
      loadProject(id);
    }
  }, [id, storeProjectId, loadProject, loadError]);

  const handleSintese = async () => {
    setLoading(true);
    try {
      const res = await api.post(`/projects/${id}/modules/canvas/sintese`, { modules: store.modules });
      setSintese(res.data.sintese);
    } catch (e) {
      console.error(e);
      alert('Erro ao gerar síntese');
    } finally {
      setLoading(false);
    }
  };

  const getModuleSummary = (key: string, name: string) => {
    const mod = store.modules[key];
    const pct = mod?.pct_completo || 0;
    
    // Pegar o primeiro campo não vazio como trecho
    const firstKey = mod?.campos ? Object.keys(mod.campos).find(k => mod.campos[k]) : null;
    const trecho = firstKey ? mod.campos[firstKey].substring(0, 50) + '...' : 'Sem dados preenchidos';

    return (
      <Card key={key} style={{ 
        display: 'flex', flexDirection: 'column', gap: '8px', 
        borderColor: pct < 100 ? 'var(--border-2)' : 'var(--border-1)',
        cursor: 'pointer'
      }} onClick={() => navigate(routes.canvas(id!, key))}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h4 style={{ margin: 0, fontSize: '14px', color: pct < 100 ? 'var(--text-2)' : 'inherit' }}>{name}</h4>
          <ProgressHex progress={pct} color={pct < 100 ? 'var(--text-2)' : 'var(--text-1)'} size={32} />
        </div>
        <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>
          {trecho}
        </div>
        {pct < 100 && (
          <div style={{ fontSize: '10px', color: 'var(--text-2)', textTransform: 'uppercase', marginTop: 'auto' }}>
            Incompleto — Clique para preencher
          </div>
        )}
      </Card>
    );
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId={moduloId}
      moduleName="Pitch do Modelo"
      icon="◉"
      color="#00FFB2"
      framework="Síntese integrada"
      bannerText="Este módulo não tem campos livres. Ele consolida os 6 anteriores em uma visão única e testa a coerência do conjunto."
      prevModule={{ id: 'kpi', name: 'KPIs' }}
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '32px' }}>
        {getModuleSummary('ideacao', 'Ideação')}
        {getModuleSummary('ideario', 'Ideário Estratégico')}
        {getModuleSummary('swot', 'Avaliação Estratégica')}
        {getModuleSummary('inovacao', 'Gestão da Inovação')}
        {getModuleSummary('gerenciais', 'Ações Gerenciais')}
        {getModuleSummary('kpi', 'KPIs')}
      </div>

      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
        <Button className="primary" onClick={handleSintese} disabled={loading}>
          {loading ? 'Gerando...' : '◈ Gerar Síntese'}
        </Button>
        <Button className="ghost" onClick={() => navigate(routes.diagnostico(id!))}>
          ⚡ Rodar Diagnóstico
        </Button>
      </div>

      {sintese && (
        <Card style={{ backgroundColor: 'var(--su)', borderColor: 'var(--border-1)' }} className="border-brand">
          <h3 style={{ margin: '0 0 16px 0', color: 'var(--text-1)' }}>Pitch do Modelo de Negócio</h3>
          <p style={{ lineHeight: '1.6', fontSize: '14px' }}>{sintese}</p>
        </Card>
      )}
    </ModuleLayout>
  );
}
