import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { SeanEllisTest, SeanEllisData } from '../../components/pmf/SeanEllisTest';
import { CohortAnalysis, CohortData } from '../../components/pmf/CohortAnalysis';
import { NpsPanel, NpsData } from '../../components/pmf/NpsPanel';
import { useProjectStore } from '../../store/useProjectStore';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { api } from '../../lib/api';

const DEFAULT_SEAN_ELLIS: SeanEllisData = { muito: 0, pouco: 0, nada: 0 };
const DEFAULT_COHORT: CohortData = { d1: 0, d7: 0, d14: 0, d30: 0, d60: 0, d90: 0 };
const DEFAULT_NPS: NpsData = { promotores: 0, neutros: 0, detratores: 0 };

export function PmfValidation() {
  const { id } = useParams<{ id: string }>();
  const updateField = useProjectStore(s => s.updateField);
  const pmfData = useProjectStore(s => s.modules['pmf']?.campos || {});

  const [veredito, setVeredito] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Initialize data if missing
  const seanEllis = (pmfData.seanEllis || DEFAULT_SEAN_ELLIS) as SeanEllisData;
  const cohort = (pmfData.cohort || DEFAULT_COHORT) as CohortData;
  const nps = (pmfData.nps || DEFAULT_NPS) as NpsData;

  const handleChange = (field: string, data: any) => {
    if (id) {
      updateField('pmf', field, data, 3);
    }
  };

  const handleEvaluate = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await api.post(`/projects/${id}/pmf/evaluate`, {
        seanEllis,
        cohort,
        nps
      });
      setVeredito(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="pmf"
      moduleName="Validação de PMF"
      icon="◎"
      color="#00FFB2"
      framework="Sean Ellis Test + Cohort Analysis + NPS"
      bannerText="Product-Market Fit não é opinião — é medição. O teste de Sean Ellis pergunta uma coisa só: quão desapontado o usuário ficaria se o produto sumisse. Abaixo de 40%, você ainda não tem PMF."
    >
      
      {veredito && (
        <Card style={{ padding: '24px', marginBottom: '16px', borderLeft: '4px solid #00FFB2' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, color: 'var(--text-light)' }}>Veredito da IA: {veredito.veredito}</h3>
            <span style={{ color: '#00FFB2', fontWeight: 'bold' }}>{veredito.confianca}% de Confiança</span>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          <p style={{ color: 'var(--text-1)', fontSize: '14px', margin: '16px 0' }}>{veredito.leitura}</p>
          
          <div>
            <h4 style={{ color: 'var(--text-2)', fontSize: '12px', textTransform: 'uppercase', marginBottom: '8px' }}>O que isso significa</h4>
            {veredito.acoes.map((acao: string, i: number) => (
              <ul style={{ margin: '8px 0', paddingLeft: '20px', color: 'var(--text-1)', fontSize: '13px' }} key={i}>
                <li>{acao}</li>
              </ul>
            ))}
          </div>

          <div>
            <h4 style={{ color: 'var(--text-2)', fontSize: '12px', textTransform: 'uppercase', marginBottom: '8px' }}>Próximos Passos Recomendados</h4>
            {veredito.proximosPassos.map((passo: string, i: number) => (
              <ul style={{ margin: '8px 0', paddingLeft: '20px', color: 'var(--text-1)', fontSize: '13px' }} key={i}>
                <li>{passo}</li>
              </ul>
            ))}
          </div>
        </div>
        </Card>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
        <div>
          <h3 style={{ margin: '0 0 16px 0', color: 'var(--text-1)', borderBottom: '1px solid var(--border-1)', paddingBottom: '8px' }}>
            Teste de Sean Ellis
          </h3>
          <SeanEllisTest data={seanEllis} onChange={data => handleChange('seanEllis', data)} />
        </div>
        <div>
          <h3 style={{ margin: '0 0 16px 0', color: 'var(--text-1)', borderBottom: '1px solid var(--border-1)', paddingBottom: '8px' }}>
            Análise de Cohort (Retenção M3)
          </h3>
          <CohortAnalysis data={cohort} onChange={data => handleChange('cohort', data)} />
        </div>
        <div>
          <h3 style={{ margin: '0 0 16px 0', color: 'var(--text-1)', borderBottom: '1px solid var(--border-1)', paddingBottom: '8px' }}>
            Net Promoter Score (NPS)
          </h3>
          <NpsPanel data={nps} onChange={data => handleChange('nps', data)} />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-1)', paddingTop: '24px' }}>
          <Button onClick={handleEvaluate} disabled={loading} style={{ background: '#00FFB2', color: '#000', fontWeight: 'bold' }}>
            {loading ? 'Avaliando...' : 'Avaliar PMF'}
          </Button>
      </div>

    </ModuleLayout>
  );
}
