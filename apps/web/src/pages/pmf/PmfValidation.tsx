import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { ModuleLayout } from '../../components/ModuleLayout';
import { SeanEllisTest, type SeanEllisData } from '../../components/pmf/SeanEllisTest';
import { CohortAnalysis, type CohortData } from '../../components/pmf/CohortAnalysis';
import { NpsPanel, type NpsData } from '../../components/pmf/NpsPanel';
import { useProjectStore } from '../../store/useProjectStore';
import { Button } from '../../components/Button';
import { LatticeLoader } from '../../components/LatticeLoader';
import { Notice } from '../../components/Notice';
import { useToast } from '../../components/Toast';
import { api } from '../../lib/api';

const DEFAULT_SEAN_ELLIS: SeanEllisData = { muito: 0, pouco: 0, nada: 0 };
const DEFAULT_COHORT: CohortData = { d1: 0, d7: 0, d14: 0, d30: 0, d60: 0, d90: 0 };
const DEFAULT_NPS: NpsData = { promotores: 0, neutros: 0, detratores: 0 };

interface Veredito {
  veredito: string;
  confianca?: number;
  leitura?: string;
  acoes?: string[];
  proximosPassos?: string[];
}

export function PmfValidation() {
  const { id } = useParams<{ id: string }>();
  const updateField = useProjectStore((s) => s.updateField);
  const pmfData = useProjectStore((s) => s.modules['pmf']?.campos);
  const toast = useToast();

  const [veredito, setVeredito] = useState<Veredito | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const seanEllis = (pmfData?.seanEllis || DEFAULT_SEAN_ELLIS) as SeanEllisData;
  const cohort = (pmfData?.cohort || DEFAULT_COHORT) as CohortData;
  const nps = (pmfData?.nps || DEFAULT_NPS) as NpsData;

  // Os campos numéricos chamam onChange ao sair do campo mesmo sem edição. Só grava se algo mudou,
  // senão apenas passar por eles marcaria o módulo como preenchido.
  const handleChange = (field: string, data: unknown) => {
    if (JSON.stringify(data) === JSON.stringify(pmfData?.[field] ?? { seanEllis: DEFAULT_SEAN_ELLIS, cohort: DEFAULT_COHORT, nps: DEFAULT_NPS }[field])) return;
    updateField('pmf', field, data, 3);
  };

  const blocos = ['seanEllis', 'cohort', 'nps'].filter((k) => pmfData?.[k]).length;
  const temDados =
    seanEllis.muito + seanEllis.pouco + seanEllis.nada + nps.promotores + nps.neutros + nps.detratores > 0 ||
    Object.values(cohort).some((v) => v > 0);

  const handleEvaluate = async () => {
    if (!id) return;
    setLoading(true);
    setFailed(false);
    try {
      const res = await api.post(`/projects/${id}/pmf/evaluate`, { seanEllis, cohort, nps });
      setVeredito(res.data);
      toast.show({ kind: 'ok', text: 'Avaliação gerada.' });
    } catch (err) {
      console.error(err);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="pmf"
      moduleName="Ajuste ao mercado"
      framework="Teste de Sean Ellis + retenção por coorte + NPS"
      progressText={<><span className="num">{blocos}</span> de <span className="num">3</span> blocos preenchidos</>}
      bannerText="O ajuste ao mercado (PMF, do inglês product-market fit) se mede, não se opina. O teste de Sean Ellis faz uma pergunta só: o quanto o usuário ficaria desapontado se o produto sumisse. A referência do teste é 40% de “muito desapontado”."
    >
      <div className="stack">
        <section aria-labelledby="pmf-ellis" className="stack stack--sm">
          <h2 id="pmf-ellis">Teste de Sean Ellis</h2>
          <SeanEllisTest data={seanEllis} onChange={(d) => handleChange('seanEllis', d)} />
        </section>
        <section aria-labelledby="pmf-cohort" className="stack stack--sm">
          <h2 id="pmf-cohort">Retenção ao longo do tempo</h2>
          <CohortAnalysis data={cohort} onChange={(d) => handleChange('cohort', d)} />
        </section>
        <section aria-labelledby="pmf-nps" className="stack stack--sm">
          <h2 id="pmf-nps">Satisfação (NPS)</h2>
          <NpsPanel data={nps} onChange={(d) => handleChange('nps', d)} />
        </section>

        <section className="module__section" aria-labelledby="pmf-ia">
          <div className="module__section-head">
            <h2 id="pmf-ia">Avaliação da IA</h2>
            <div className="cluster">
              <Button variant="primary" onClick={handleEvaluate} disabled={loading || !temDados}>
                <Sparkles size={18} aria-hidden="true" /> {loading ? 'Gerando avaliação…' : veredito ? 'Gerar avaliação de novo' : 'Gerar avaliação'}
              </Button>
            </div>
          </div>
          {!temDados && <p className="muted">Preencha pelo menos um dos três blocos acima para a IA poder avaliar.</p>}
          {loading && (
            <p role="status" className="muted">
              <LatticeLoader size={20} label="Gerando a avaliação…" /> Analisando os seus números. Pode levar até 30 segundos.
            </p>
          )}
          {failed && (
            <Notice title="Não foi possível gerar a avaliação." action={<Button onClick={handleEvaluate}>Tentar de novo</Button>}>
              O serviço de IA pode estar sobrecarregado ou a conexão caiu. Seus números continuam salvos; tente de novo em alguns instantes.
            </Notice>
          )}
          {veredito && (
            <div className="ai-card">
              <p className="ai-caption">Gerado pela IA a partir dos números acima. Confira antes de usar: ela pode errar. A avaliação não fica salva.</p>
              <h3>
                <span className="ai-mark">{veredito.veredito}</span>
                {typeof veredito.confianca === 'number' && (
                  <span className="muted"> · confiança estimada pela IA: <span className="num">{veredito.confianca}%</span></span>
                )}
              </h3>
              {veredito.leitura && <p>{veredito.leitura}</p>}
              {veredito.acoes && veredito.acoes.length > 0 && (
                <div>
                  <h3>O que isso significa</h3>
                  <ul>{veredito.acoes.map((a, i) => <li key={i}>{a}</li>)}</ul>
                </div>
              )}
              {veredito.proximosPassos && veredito.proximosPassos.length > 0 && (
                <div>
                  <h3>Próximos passos recomendados</h3>
                  <ul>{veredito.proximosPassos.map((a, i) => <li key={i}>{a}</li>)}</ul>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </ModuleLayout>
  );
}
