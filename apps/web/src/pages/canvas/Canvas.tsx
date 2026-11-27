import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { routes } from '../../lib/routes';
import { findItem } from '../../lib/journey';
import { ModuleLayout } from '../../components/ModuleLayout';
import { useProjectStore } from '../../store/useProjectStore';
import { Button, buttonClass } from '../../components/Button';
import { StatusBadge, statusFromPct } from '../../components/Badge';
import { Notice } from '../../components/Notice';
import { ProgressBar } from '../../components/ProgressHex';
import { api } from '../../lib/api';
import { Field } from '../../components/Field';
import { useModule } from '../../lib/useModule';

const SUMMARY = ['ideacao', 'ideario', 'swot', 'inovacao', 'gerenciais', 'kpi'];
const MIN_BRIEFING = 20;

/** Primeiro campo preenchido do módulo, cortado em 80 caracteres. */
function excerpt(campos?: Record<string, unknown>) {
  const first = campos && Object.values(campos).find((v) => typeof v === 'string' && v.trim());
  if (typeof first !== 'string') return 'Nada preenchido ainda.';
  return first.length > 80 ? `${first.slice(0, 80)}…` : first;
}

export function Canvas() {
  const { id } = useParams<{ id: string }>();
  const modules = useProjectStore((s) => s.modules);
  // Um campo só: o briefing que a pessoa escreve. Ele define o % do módulo.
  const { campos, set } = useModule('canvas', 1);
  const briefing: string = campos.briefing || '';
  const podeConferir = briefing.trim().length >= MIN_BRIEFING;
  const [conferencia, setConferencia] = useState<{ incoerencias: string[]; lacunas: string[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  // A IA não escreve o briefing: só compara o texto da pessoa com os módulos e aponta o que não combina.
  const handleConferir = async () => {
    setLoading(true);
    setFailed(false);
    try {
      const res = await api.post(`/projects/${id}/metodo/coerencia`, { briefing });
      setConferencia({
        incoerencias: Array.isArray(res.data?.incoerencias) ? res.data.incoerencias : [],
        lacunas: Array.isArray(res.data?.lacunas) ? res.data.lacunas : [],
      });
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
      moduleId="canvas"
      moduleName="Síntese do negócio"
      framework="Síntese integrada do modelo"
      bannerText="Última etapa do quadro. Releia os seis módulos anteriores, que aparecem resumidos abaixo, e escreva o briefing do negócio com as suas palavras. Depois, confira se o briefing e os módulos contam a mesma história."
    >
      <ul className="summary-grid" aria-label="Resumo dos módulos">
        {SUMMARY.map((key) => {
          const item = findItem(key)!;
          const mod = modules[key];
          const pct = mod?.pct_completo || 0;
          return (
            <li key={key}>
              <Link to={routes.canvas(id!, key)} className="summary-card">
                <span className="summary-card__head">
                  {item.name}
                  <StatusBadge status={statusFromPct(pct)} />
                </span>
                <span className="summary-card__text">{excerpt(mod?.campos)}</span>
                <ProgressBar value={pct} label={`${item.name}: ${pct}%`} />
              </Link>
            </li>
          );
        })}
      </ul>

      <Field
        label="Briefing do negócio"
        hint="Em até cinco linhas, com as suas palavras: o que é o negócio, para quem, que problema resolve, como ganha dinheiro e por que a sua equipe. Use o que você já respondeu nos módulos acima. Este texto é o ponto de partida do Sumário executivo, no Planejamento."
        rows={6}
        value={briefing}
        onChange={(v) => set('briefing', v)}
      />

      <section className="module__section" aria-labelledby="coerencia-title">
        <div className="module__section-head">
          <h2 id="coerencia-title">Conferir a coerência</h2>
          <div className="cluster">
            <Button onClick={handleConferir} disabled={loading || !podeConferir}>
              <Sparkles size={16} aria-hidden="true" /> {loading ? 'Conferindo…' : 'Conferir com IA'}
            </Button>
            <Link to={routes.diagnostico(id!)} className={buttonClass('ghost')}>Gerar diagnóstico</Link>
          </div>
        </div>
        <p className="ff__hint">
          {podeConferir
            ? 'A IA compara o seu briefing com os módulos e aponta o que não combina ou o que falta. Ela não reescreve o seu texto: quem decide o que mudar é você.'
            : 'Escreva o briefing para poder conferir a coerência com os módulos.'}
        </p>
        {failed && (
          <Notice title="Não foi possível conferir agora." action={<Button size="sm" onClick={handleConferir}>Tentar de novo</Button>}>
            A IA não respondeu. O seu briefing e os módulos continuam salvos.
          </Notice>
        )}
        {conferencia && (
          <div className="ai-card" aria-live="polite">
            <p className="hip-ia__title"><span className="ai-mark">Conferência da IA</span>, feita só com o que você escreveu</p>
            {conferencia.incoerencias.length === 0 && conferencia.lacunas.length === 0 && (
              <p>Não encontrei pontos em que o briefing e os módulos se contradizem, nem perguntas sem resposta. Releia mesmo assim: a decisão é sua.</p>
            )}
            {conferencia.incoerencias.length > 0 && (
              <>
                <p className="hip-ia__title">O que não combina</p>
                <ul>{conferencia.incoerencias.map((t) => <li key={t}>{t}</li>)}</ul>
              </>
            )}
            {conferencia.lacunas.length > 0 && (
              <>
                <p className="hip-ia__title">O que o briefing ainda não responde</p>
                <ul>{conferencia.lacunas.map((t) => <li key={t}>{t}</li>)}</ul>
              </>
            )}
          </div>
        )}
      </section>
    </ModuleLayout>
  );
}
