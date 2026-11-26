import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Presentation, Sparkles } from 'lucide-react';
import { PageLayout } from '../../components/PageLayout';
import { Button, buttonClass } from '../../components/Button';
import { HexLoader } from '../../components/HexLoader';
import { Notice } from '../../components/Notice';
import { ProgressHex } from '../../components/ProgressHex';
import { useToast } from '../../components/Toast';
import { useProjectStore } from '../../store/useProjectStore';
import { api } from '../../lib/api';
import { stepOf } from '../../lib/journey';
import { MetodoReferencias } from '../../components/MetodoReferencias';

interface PitchFormat {
  id: string;
  nome: string;
  slidesCount: number;
  quandoUsar: string;
}

interface Slide {
  numero: number;
  titulo: string;
  bullets?: string[];
  notas?: string;
  critica?: string;
}

interface PitchContent {
  score?: number;
  elevatorPitch?: string;
  dimensoes?: Record<string, number>;
  slidesGap?: string[];
  slides?: Slide[];
}

interface Pitch {
  id: string;
  formato: string;
  conteudo?: PitchContent;
}

const DIM_LABEL: Record<string, string> = {
  time: 'Time',
  tracao: 'Tração',
  clareza: 'Clareza',
  mercado: 'Mercado',
  defensabilidade: 'Defensabilidade',
};

export function PitchGenerator() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const store = useProjectStore();
  const { projectId, loadProject, loadError } = store;

  const [formats, setFormats] = useState<PitchFormat[]>([]);
  const [formatsFailed, setFormatsFailed] = useState(false);
  const [selected, setSelected] = useState('sequoia');
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pitch, setPitch] = useState<Pitch | null>(null);

  useEffect(() => {
    if (id && projectId !== id && !loadError) loadProject(id);
  }, [id, projectId, loadProject, loadError]);

  const loadFormats = () => {
    setFormatsFailed(false);
    api.get('/pitch/formats').then((res) => setFormats(res.data)).catch(() => setFormatsFailed(true));
  };

  useEffect(() => {
    loadFormats();
    api
      .get(`/projects/${id}/pitch`)
      .then((res) => {
        if (res.data && res.data.length > 0) {
          setPitch(res.data[0]);
          setSelected(String(res.data[0].formato).toLowerCase());
        }
      })
      .catch(() => undefined);
  }, [id]);

  const handleGenerate = async () => {
    if (!id) return;
    setLoading(true);
    setFailed(false);
    try {
      const res = await api.post(`/projects/${id}/pitch`, { formatId: selected });
      setPitch(res.data);
      toast.show({ kind: 'ok', text: 'Pitch gerado.' });
    } catch (err) {
      console.error(err);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const c = pitch?.conteudo;
  const hasData = Object.values(store.modules).some((m) => m.pct_completo > 0);

  return (
    <PageLayout
      title="Pitch"
      stage={stepOf('pitch')?.number}
      lede="Escolha um formato. A IA monta os slides a partir dos módulos que você preencheu. O pitch serve para conseguir a próxima reunião, não para fechar investimento na hora."
      meta={<MetodoReferencias moduloId="pitch" />}
    >
      <div className="stack">
        <section aria-labelledby="formato-title" className="stack stack--sm">
          <h2 id="formato-title">Formato</h2>
          {formatsFailed && (
            <Notice title="Não foi possível carregar os formatos." action={<Button size="sm" onClick={loadFormats}>Tentar de novo</Button>}>
              A conexão pode ter caído.
            </Notice>
          )}
          <fieldset className="choices">
            <legend className="sr-only">Formato do pitch</legend>
            {formats.map((f) => (
              <label key={f.id} className="choice">
                <input type="radio" name="formato" value={f.id} checked={selected === f.id} onChange={() => setSelected(f.id)} />
                <span className="choice__mark" aria-hidden="true" />
                <span className="choice__body">
                  <span className="choice__title">{f.nome}</span>
                  <span className="choice__meta"><span className="num">{f.slidesCount}</span> slides</span>
                  <span className="choice__meta">{f.quandoUsar}</span>
                </span>
              </label>
            ))}
          </fieldset>

          {!hasData && projectId === id && (
            <p className="muted">Nenhum módulo tem conteúdo ainda, então o pitch sairia vazio. Preencha pelo menos a Ideação antes de gerar.</p>
          )}
          <div className="cluster">
            <Button variant="primary" onClick={handleGenerate} disabled={loading || formats.length === 0}>
              <Sparkles size={18} aria-hidden="true" /> {loading ? 'Gerando pitch…' : pitch ? 'Gerar pitch de novo' : 'Gerar pitch'}
            </Button>
            {loading && (
              <span role="status" className="muted">
                <HexLoader size={20} label="Gerando o pitch…" /> Montando os slides. Pode levar até 30 segundos.
              </span>
            )}
          </div>
          {failed && (
            <Notice title="Não foi possível gerar o pitch." action={<Button onClick={handleGenerate}>Tentar de novo</Button>}>
              O serviço de IA pode estar sobrecarregado ou a conexão caiu. Seus módulos continuam salvos; tente de novo em alguns instantes.
            </Notice>
          )}
        </section>

        {c && (
          <section className="stack" aria-labelledby="resultado-title">
            <div className="module__section-head">
              <h2 id="resultado-title">Pitch gerado</h2>
              <Link to={`/app/projeto/${id}/pitch/${pitch!.id}/apresentar`} className={buttonClass('primary')}>
                <Presentation size={18} aria-hidden="true" /> Abrir apresentação
              </Link>
            </div>
            <p className="ai-caption">Gerado pela IA a partir dos seus módulos. Confira antes de apresentar: ela pode errar.</p>

            <div className="ai-card">
              <div className="pitch-score">
                {typeof c.score === 'number' && (
                  <div className="pitch-score__side">
                    <ProgressHex progress={c.score} size={88} />
                    <span className="ai-caption">Nota da IA, de 0 a 100</span>
                  </div>
                )}
                <div className="pitch-score__main">
                  {c.elevatorPitch && (
                    <div>
                      <h3>Pitch de elevador</h3>
                      <p className="quote">{c.elevatorPitch}</p>
                    </div>
                  )}
                  {c.dimensoes && (
                    <ul className="dims" aria-label="Nota por dimensão">
                      {Object.entries(c.dimensoes).map(([k, v]) => (
                        <li key={k}>
                          <span><span>{DIM_LABEL[k] ?? k}</span><span className="num">{v}</span></span>
                          <span className="bar-gold" role="presentation"><span style={{ width: `${Math.max(0, Math.min(100, v))}%` }} /></span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              {c.slidesGap && c.slidesGap.length > 0 && (
                <div>
                  <h3>O que a IA apontou como lacunas</h3>
                  <ul>{c.slidesGap.map((g, i) => <li key={i}>{g}</li>)}</ul>
                </div>
              )}
            </div>

            {c.slides && (
              <>
                <h2>Slides</h2>
                <ul className="slides-grid">
                  {c.slides.map((s) => (
                    <li key={s.numero}>
                      <article className="slide-card">
                        <p className="muted">Slide <span className="num">{s.numero}</span></p>
                        <h3>{s.titulo}</h3>
                        <ul>{(s.bullets ?? []).map((b, i) => <li key={i}>{b}</li>)}</ul>
                        {(s.notas || s.critica) && (
                          <div className="slide-card__notes">
                            {s.notas && <p><strong>Notas de quem apresenta:</strong> {s.notas}</p>}
                            {s.critica && <p><strong className="ai-mark">Dica da IA:</strong> {s.critica}</p>}
                          </div>
                        )}
                      </article>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        )}
      </div>
    </PageLayout>
  );
}
