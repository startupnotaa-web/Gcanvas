import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { routes } from '../../lib/routes';
import { findItem } from '../../lib/journey';
import { ModuleLayout } from '../../components/ModuleLayout';
import { useProjectStore } from '../../store/useProjectStore';
import { Button, buttonClass } from '../../components/Button';
import { Badge, StatusBadge, statusFromPct } from '../../components/Badge';
import { Notice } from '../../components/Notice';
import { ProgressBar } from '../../components/ProgressHex';
import { useToast } from '../../components/Toast';
import { api } from '../../lib/api';

const SUMMARY = ['ideacao', 'ideario', 'swot', 'inovacao', 'gerenciais', 'kpi'];

/** Primeiro campo preenchido do módulo, cortado em 80 caracteres. */
function excerpt(campos?: Record<string, unknown>) {
  const first = campos && Object.values(campos).find((v) => typeof v === 'string' && v.trim());
  if (typeof first !== 'string') return 'Nada preenchido ainda.';
  return first.length > 80 ? `${first.slice(0, 80)}…` : first;
}

export function Canvas() {
  const { id } = useParams<{ id: string }>();
  const modules = useProjectStore((s) => s.modules);
  const toast = useToast();
  const [sintese, setSintese] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleSintese = async () => {
    setLoading(true);
    setFailed(false);
    try {
      const res = await api.post(`/projects/${id}/modules/canvas/sintese`, { modules });
      setSintese(res.data.sintese);
      toast.show({ kind: 'info', text: 'Síntese gerada (demonstração).' });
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
      moduleName="Descrição do negócio"
      framework="Síntese integrada"
      bannerText="Este módulo não tem campos para preencher. Ele reúne os seis módulos anteriores numa visão só, para você conferir se as respostas combinam entre si."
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

      <section className="module__section" aria-labelledby="sintese-title">
        <div className="module__section-head">
          <h2 id="sintese-title">Síntese do modelo de negócio</h2>
          <div className="cluster">
            <Button onClick={handleSintese} disabled={loading}>
              <Sparkles size={16} aria-hidden="true" /> {loading ? 'Gerando síntese…' : 'Gerar síntese'}
            </Button>
            <Badge variant="demo" title="O texto devolvido é um exemplo fixo, igual para todos os projetos.">Demonstração</Badge>
            <Link to={routes.diagnostico(id!)} className={buttonClass('ghost')}>Gerar diagnóstico</Link>
          </div>
        </div>
        {failed && (
          <Notice title="Não foi possível gerar a síntese." action={<Button size="sm" onClick={handleSintese}>Tentar de novo</Button>}>
            A conexão pode ter caído. Seus módulos continuam salvos.
          </Notice>
        )}
        {sintese && (
          <div className="demo-box">
            <div className="demo-box__head">
              <Badge variant="demo">Demonstração</Badge>
              <p className="muted">Texto de exemplo, igual para todos os projetos. A síntese de verdade ainda não existe.</p>
            </div>
            <p>{sintese}</p>
          </div>
        )}
      </section>
    </ModuleLayout>
  );
}
