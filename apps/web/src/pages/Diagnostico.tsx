import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProjectStore } from '../store/useProjectStore';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { HexLoader } from '../components/HexLoader';
import { EmptyState } from '../components/EmptyState';
import { routes } from '../lib/routes';
import { api } from '../lib/api';

interface DiagnosticoData {
  alertas: string[];
  pontosFortes: string[];
  recomendacoes: string[];
}

export function Diagnostico() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const store = useProjectStore();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DiagnosticoData | null>(null);

  const storeProjectId = store.projectId;
  const loadProject = store.loadProject;
  const loadError = store.loadError;

  useEffect(() => {
    if (id && storeProjectId !== id && !loadError) {
      loadProject(id);
    }
  }, [id, storeProjectId, loadProject, loadError]);

  // Verificar se tem dados suficientes (pelo menos 1 campo preenchido em qualquer módulo)
  const hasData = Object.values(store.modules).some(mod => mod.pct_completo > 0);

  useEffect(() => {
    if (store.projectId === id && hasData) {
      setLoading(true);
      setError(null);
      api.post(`/projects/${id}/diagnostics`)
        .then(res => {
          setData(res.data);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setError('Ocorreu um erro ao processar o diagnóstico. Tente novamente mais tarde.');
          setLoading(false);
        });
    } else if (store.projectId === id && !hasData) {
      setLoading(false);
    }
  }, [store.projectId, id, hasData]);

  if (loadError) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px', gap: '16px' }}>
        <div className="text-error" style={{ fontSize: '18px', fontWeight: 'bold' }}>{loadError}</div>
        <Button onClick={() => loadProject(id!)} variant="primary">
          Tentar novamente
        </Button>
      </div>
    );
  }

  if (!store.projectId) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '64px' }}>
        <HexLoader size={48} />
      </div>
    );
  }

  if (loading && hasData) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px', gap: '24px', height: '60vh' }}>
        <HexLoader size={64} />
        <div style={{ color: 'var(--text-2)', fontFamily: 'Space Mono, monospace', fontSize: '14px' }}>
          Analisando todas as dimensões do projeto através de IA...
        </div>
      </div>
    );
  }

  if (!hasData) {
    return (
      <div style={{ height: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <EmptyState 
          title="Dados insuficientes"
          description="Este projeto ainda não possui dados suficientes para um diagnóstico. Preencha pelo menos um módulo do G-Canvas para iniciar."
          action={
            <Button variant="primary" onClick={() => navigate(routes.canvas(id!, 'ideacao'))}>
              Ir para Ideação
            </Button>
          }
        />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ height: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <EmptyState 
          title="Erro no Diagnóstico"
          description={error}
          action={
            <Button variant="primary" onClick={() => window.location.reload()}>
              Tentar Novamente
            </Button>
          }
        />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <div className="terminal-header">G-CANVAS :: DIAGNÓSTICO</div>
          <h2>Visão Geral do Negócio</h2>
        </div>
        <Button variant="ghost" onClick={() => navigate(routes.canvasBase(id!))}>
          Voltar ao Canvas
        </Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Gráfico Mockado - a IA não gera geometria do gráfico, apenas texto por enquanto */}
        <Card style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px 24px', background: 'var(--su)' }}>
          <h3 style={{ marginBottom: '32px', color: 'var(--text-1)' }}>Maturidade por Dimensão</h3>
          <div style={{ 
            width: '300px', 
            height: '300px', 
            position: 'relative',
            background: 'radial-gradient(circle, var(--border-1) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
            border: '1px solid var(--border-2)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {/* Hexágono Mock representando gráfico radar */}
            <div style={{
              width: '200px',
              height: '200px',
              background: 'var(--gradient-brand-subtle)',
              clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
              opacity: 0.5,
              border: '2px solid #00FFB2',
            }} />
            <div style={{ position: 'absolute', top: '-24px', color: 'var(--text-3)', fontSize: '11px' }}>Mercado</div>
            <div style={{ position: 'absolute', bottom: '-24px', color: 'var(--text-3)', fontSize: '11px' }}>Produto</div>
            <div style={{ position: 'absolute', left: '-32px', color: 'var(--text-3)', fontSize: '11px' }}>Time</div>
            <div style={{ position: 'absolute', right: '-48px', color: 'var(--text-3)', fontSize: '11px' }}>Finanças</div>
          </div>
        </Card>

        {/* Alertas */}
        <Card style={{ borderColor: 'var(--border-2)' }}>
          <h3 style={{ marginBottom: '16px', color: 'var(--text-1)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: '#FF3366' }}>⚠️</span> Alertas de Risco
          </h3>
          <ul style={{ paddingLeft: '20px', margin: 0, color: 'var(--text-2)', fontSize: '14px', lineHeight: 1.6 }}>
            {data.alertas.map((alerta, i) => <li key={i} style={{ marginBottom: '8px' }}>{alerta}</li>)}
          </ul>
        </Card>

        {/* Pontos Fortes */}
        <Card style={{ borderColor: 'var(--border-2)' }}>
          <h3 style={{ marginBottom: '16px', color: 'var(--text-1)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: '#00FFB2' }}>✓</span> Pontos Fortes
          </h3>
          <ul style={{ paddingLeft: '20px', margin: 0, color: 'var(--text-2)', fontSize: '14px', lineHeight: 1.6 }}>
            {data.pontosFortes.map((ponto, i) => <li key={i} style={{ marginBottom: '8px' }}>{ponto}</li>)}
          </ul>
        </Card>

        {/* Recomendações */}
        <Card style={{ gridColumn: '1 / -1', borderColor: 'var(--border-2)', background: 'var(--su)' }}>
          <h3 style={{ marginBottom: '16px', color: 'var(--text-1)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: '#00D1FF' }}>💡</span> Recomendações Estratégicas
          </h3>
          <ul style={{ paddingLeft: '20px', margin: 0, color: 'var(--text-2)', fontSize: '14px', lineHeight: 1.6 }}>
            {data.recomendacoes.map((rec, i) => <li key={i} style={{ marginBottom: '8px' }}>{rec}</li>)}
          </ul>
        </Card>
      </div>
    </div>
  );
}
