import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { SwotGrid } from '../../components/SwotGrid';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Badge';
import { Notice } from '../../components/Notice';
import { useToast } from '../../components/Toast';
import { useModule } from '../../lib/useModule';
import { api } from '../../lib/api';

interface Tows {
  fo: string;
  fa: string;
  do: string;
  da: string;
}

const TOWS_LABELS: [keyof Tows, string][] = [
  ['fo', 'Forças + Oportunidades'],
  ['fa', 'Forças + Ameaças'],
  ['do', 'Fraquezas + Oportunidades'],
  ['da', 'Fraquezas + Ameaças'],
];

export function Swot() {
  const { id } = useParams<{ id: string }>();
  const { campos, set } = useModule('swot', 4);
  const toast = useToast();
  const [tows, setTows] = useState<Tows | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const cruzar = async () => {
    setLoading(true);
    setFailed(false);
    try {
      const res = await api.post(`/projects/${id}/modules/swap/tows`, { campos });
      setTows(res.data.estrategias);
      toast.show({ kind: 'info', text: 'Matriz cruzada (demonstração).' });
    } catch (e) {
      console.error(e);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="swot"
      moduleName="Avaliação estratégica"
      framework="Análise FOFA → Matriz TOWS"
      bannerText="A FOFA sozinha é só um inventário. O valor está no cruzamento: como usar as forças para aproveitar as oportunidades e como corrigir as fraquezas antes que as ameaças as explorem."
    >
      <SwotGrid>
        <Field
          label="O que você faz melhor do que os concorrentes?"
          hint="Força: algo seu, positivo. Exigência básica do mercado não é força."
          value={campos.forcas || ''}
          onChange={(v) => set('forcas', v)}
        />
        <Field
          label="O que atrapalha você a entregar a sua oferta?"
          hint="Fraqueza: algo seu, negativo."
          value={campos.fraquezas || ''}
          onChange={(v) => set('fraquezas', v)}
        />
        <Field
          label="Que mudança de fora você pode aproveitar?"
          hint="Oportunidade: algo externo, positivo."
          value={campos.oportunidades || ''}
          onChange={(v) => set('oportunidades', v)}
        />
        <Field
          label="O que de fora pode inviabilizar o projeto?"
          hint="Ameaça: algo externo, negativo, que você não controla."
          value={campos.ameacas || ''}
          onChange={(v) => set('ameacas', v)}
        />
      </SwotGrid>

      <section className="module__section" aria-labelledby="tows-title">
        <div className="module__section-head">
          <h2 id="tows-title">Cruzar a matriz FOFA</h2>
          <div className="cluster">
            <Button onClick={cruzar} disabled={loading}>{loading ? 'Cruzando a matriz…' : 'Cruzar a matriz'}</Button>
            <Badge variant="demo" title="O texto devolvido é um exemplo fixo, igual para todos os projetos.">Demonstração</Badge>
          </div>
        </div>
        {failed && (
          <Notice title="Não foi possível cruzar a matriz." action={<Button size="sm" onClick={cruzar}>Tentar de novo</Button>}>
            A conexão pode ter caído. Suas respostas continuam salvas.
          </Notice>
        )}
        {tows && (
          <div className="demo-box">
            <div className="demo-box__head">
              <Badge variant="demo">Demonstração</Badge>
              <p className="muted">Texto de exemplo, igual para todos os projetos. O cruzamento de verdade ainda não existe.</p>
            </div>
            <div className="grid-2">
              {TOWS_LABELS.map(([k, label]) => (
                <div key={k}>
                  <h3>{label}</h3>
                  <p>{tows[k]}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </ModuleLayout>
  );
}
