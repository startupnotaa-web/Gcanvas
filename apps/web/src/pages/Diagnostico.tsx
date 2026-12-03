import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, Check, Lightbulb, Sparkles } from 'lucide-react';
import { useProjectStore } from '../store/useProjectStore';
import { Button, buttonClass } from '../components/Button';
import { LatticeLoader } from '../components/LatticeLoader';
import { EmptyState } from '../components/EmptyState';
import { Notice } from '../components/Notice';
import { PageLayout } from '../components/PageLayout';
import { useToast } from '../components/Toast';
import { routes } from '../lib/routes';
import { stepOf } from '../lib/journey';
import { api } from '../lib/api';

interface DiagnosticoData {
  alertas: string[];
  pontosFortes: string[];
  recomendacoes: string[];
}

type Phase = 'idle' | 'loading' | 'done' | 'error';

/**
 * Diagnóstico do projeto pela IA. A IA lê os módulos preenchidos e devolve alertas, pontos fortes e
 * recomendações. O resultado NÃO é salvo no servidor: ao sair da página, é preciso gerar de novo.
 * (Antes a página chamava a IA sozinha a cada visita e mostrava um gráfico de radar decorativo,
 * sem dados por trás; o gráfico saiu.)
 */
export function Diagnostico() {
  const { id } = useParams<{ id: string }>();
  const store = useProjectStore();
  const toast = useToast();
  const [phase, setPhase] = useState<Phase>('idle');
  const [data, setData] = useState<DiagnosticoData | null>(null);

  const { projectId, loadProject, loadError } = store;
  useEffect(() => {
    if (id && projectId !== id && !loadError) loadProject(id);
  }, [id, projectId, loadProject, loadError]);

  const filled = Object.values(store.modules).filter((m) => m.pct_completo > 0).length;

  const gerar = async () => {
    setPhase('loading');
    try {
      const res = await api.post(`/projects/${id}/diagnostics`);
      setData({
        alertas: res.data.alertas ?? [],
        pontosFortes: res.data.pontosFortes ?? [],
        recomendacoes: res.data.recomendacoes ?? [],
      });
      setPhase('done');
      toast.show({ kind: 'ok', text: 'Diagnóstico gerado.' });
    } catch (err) {
      console.error(err);
      setPhase('error');
    }
  };

  if (loadError) {
    return (
      <Notice title="Não foi possível carregar o projeto." action={<Button onClick={() => loadProject(id!)}>Tentar de novo</Button>}>
        A conexão pode ter caído, ou o projeto não existe mais.
      </Notice>
    );
  }
  if (projectId !== id) {
    return (
      <p role="status" className="muted">
        <LatticeLoader size={20} label="Carregando o projeto…" /> Carregando o projeto…
      </p>
    );
  }

  return (
    <PageLayout
      title="Diagnóstico"
      stage={stepOf('diagnostico')?.number}
      lede="A IA lê os módulos que você preencheu e aponta riscos, pontos fortes e próximos passos."
      actions={
        phase === 'done' ? (
          <Button onClick={gerar}>Gerar diagnóstico de novo</Button>
        ) : undefined
      }
    >
      {filled === 0 && (
        <EmptyState
          title="Ainda não há o que diagnosticar"
          description="O diagnóstico lê os módulos preenchidos, e nenhum módulo deste projeto tem conteúdo. Comece pela Ideação."
          action={<Link to={routes.canvas(id!, 'ideacao')} className={buttonClass('primary')}>Abrir Ideação</Link>}
        />
      )}

      {filled > 0 && phase === 'idle' && (
        <div className="stack stack--sm">
          <p>
            Vamos analisar <span className="num">{filled}</span> {filled === 1 ? 'módulo preenchido' : 'módulos preenchidos'}.
            Quanto mais respostas, melhor o diagnóstico.
          </p>
          <div>
            <Button variant="primary" onClick={gerar}>
              <Sparkles size={18} aria-hidden="true" /> Gerar diagnóstico
            </Button>
          </div>
          <p className="muted">O diagnóstico não fica salvo: ao sair da página, gere de novo.</p>
        </div>
      )}

      {phase === 'loading' && (
        <div className="stack stack--sm" role="status">
          <p><LatticeLoader size={24} label="Gerando o diagnóstico…" /></p>
          <p>Analisando <span className="num">{filled}</span> {filled === 1 ? 'módulo' : 'módulos'}. Pode levar até 30 segundos.</p>
        </div>
      )}

      {phase === 'error' && (
        <Notice title="Não foi possível gerar o diagnóstico." action={<Button onClick={gerar}>Tentar de novo</Button>}>
          O serviço de IA pode estar sobrecarregado ou a conexão caiu. Seus módulos continuam salvos; tente de novo em alguns instantes.
        </Notice>
      )}

      {phase === 'done' && data && (
        <div className="stack">
          <p className="ai-caption">Gerado pela IA a partir dos seus módulos. Confira antes de usar: ela pode errar.</p>
          <div className="result-grid">
            <section className="ai-card" aria-labelledby="dg-alertas">
              <h2 id="dg-alertas"><AlertTriangle size={20} aria-hidden="true" /> Alertas de risco</h2>
              {data.alertas.length ? <ul>{data.alertas.map((a, i) => <li key={i}>{a}</li>)}</ul> : <p className="muted">A IA não apontou alertas.</p>}
            </section>
            <section className="ai-card" aria-labelledby="dg-fortes">
              <h2 id="dg-fortes"><Check size={20} aria-hidden="true" /> Pontos fortes</h2>
              {data.pontosFortes.length ? <ul>{data.pontosFortes.map((a, i) => <li key={i}>{a}</li>)}</ul> : <p className="muted">A IA não apontou pontos fortes.</p>}
            </section>
            <section className="ai-card result-grid__wide" aria-labelledby="dg-recs">
              <h2 id="dg-recs"><Lightbulb size={20} aria-hidden="true" /> Recomendações</h2>
              {data.recomendacoes.length ? <ul>{data.recomendacoes.map((a, i) => <li key={i}>{a}</li>)}</ul> : <p className="muted">A IA não fez recomendações.</p>}
            </section>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
