import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { api } from '../../lib/api';
import { formatDate } from '../../lib/labels';
import { Button } from '../../components/Button';
import { FormField } from '../../components/FormField';
import { HexLoader } from '../../components/HexLoader';
import { Notice } from '../../components/Notice';
import { PageLayout } from '../../components/PageLayout';
import { useToast } from '../../components/Toast';

interface Pesquisa {
  tam?: { valor?: string; fonte?: string };
  sam?: { valor?: string; metodologia?: string };
  som?: { valor?: string; premissa?: string };
  cagr?: { valor?: string; periodo?: string };
  concorrentes?: { nome: string; tipo?: string; diferencial?: string; tracao?: string }[];
  tendencias?: string[];
  regulatorio?: string;
  oportunidade?: string;
  fontes?: { titulo: string; url: string }[];
}

const SETORES = ['Tecnologia', 'Saúde', 'Finanças', 'Educação', 'Varejo', 'Indústria', 'Serviços', 'Agrotech', 'Outro'];

/** Só abre links http(s): a lista de fontes vem da IA e não pode virar um `javascript:`. */
const urlSegura = (u?: string) => (u && /^https?:\/\//i.test(u) ? u : undefined);

/**
 * Pesquisa de mercado feita pela IA com busca na internet (Google Search). Os valores são estimativas:
 * cada um mostra a fonte, o método ou a premissa. A versão antiga desenhava um funil com proporções
 * fixas (100/60/20) que não vinham da pesquisa; saiu.
 */
export function PesquisaMercado() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [data, setData] = useState<Pesquisa | null>(null);
  const [feitaEm, setFeitaEm] = useState<string | null>(null);
  const [setor, setSetor] = useState('Tecnologia');
  const [mercadoAlvo, setMercadoAlvo] = useState('');

  useEffect(() => {
    api
      .get(`/projects/${id}/market-research`)
      .then((res) => {
        if (res.data && res.data.length > 0) {
          setData(res.data[0].dados);
          setFeitaEm(res.data[0].created_at);
        }
      })
      .catch(() => undefined);
  }, [id]);

  const handlePesquisar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !mercadoAlvo.trim()) return;
    setLoading(true);
    setFailed(false);
    try {
      const res = await api.post(`/projects/${id}/market-research`, { setor, mercadoAlvo });
      setData(res.data.dados);
      setFeitaEm(res.data.created_at ?? new Date().toISOString());
      toast.show({ kind: 'ok', text: 'Pesquisa pronta.' });
    } catch (err) {
      console.error(err);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout
      title="Mercado"
      lede="A IA pesquisa na internet o tamanho do seu mercado, os concorrentes e as tendências, e cita as fontes."
    >
      <div className="stack">
        <form className="form form-card" onSubmit={handlePesquisar} noValidate>
          <FormField label="Em que setor o projeto atua?">
            {(a) => (
              <select {...a} value={setor} onChange={(e) => setSetor(e.target.value)}>
                {SETORES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            )}
          </FormField>
          <FormField label="Qual é o mercado-alvo?" hint="O público ou o nicho. Por exemplo: clínicas odontológicas de pequeno porte no Brasil.">
            {(a) => <input {...a} value={mercadoAlvo} onChange={(e) => setMercadoAlvo(e.target.value)} />}
          </FormField>
          <div className="cluster">
            <Button type="submit" variant="primary" disabled={loading || !mercadoAlvo.trim()}>
              <Search size={18} aria-hidden="true" /> {loading ? 'Pesquisando…' : data ? 'Pesquisar de novo' : 'Pesquisar mercado'}
            </Button>
            {loading && (
              <span role="status" className="muted">
                <HexLoader size={20} label="Pesquisando o mercado…" /> Buscando fontes e montando a análise. Pode levar até 1 minuto.
              </span>
            )}
          </div>
        </form>

        {failed && (
          <Notice title="Não foi possível fazer a pesquisa." action={<Button onClick={() => handlePesquisar({ preventDefault() {} } as React.FormEvent)}>Tentar de novo</Button>}>
            O serviço de IA pode estar sobrecarregado ou a conexão caiu. Tente de novo em alguns instantes.
          </Notice>
        )}

        {data && (
          <div className="stack">
            <p className="ai-caption">
              Gerado pela IA com busca na internet{feitaEm && <> em <span className="num">{formatDate(feitaEm)}</span></>}. Os valores são estimativas: confira nas fontes antes de usar.
            </p>

            <div className="result-grid result-grid--3">
              <section className="ai-card" aria-labelledby="m-tam">
                <h2 id="m-tam">Mercado total (TAM)</h2>
                <p className="kpi__value">{data.tam?.valor || '—'}</p>
                <p className="muted">Fonte: {data.tam?.fonte || 'não informada'}</p>
              </section>
              <section className="ai-card" aria-labelledby="m-sam">
                <h2 id="m-sam">Mercado que você atende (SAM)</h2>
                <p className="kpi__value">{data.sam?.valor || '—'}</p>
                <p className="muted">Como foi calculado: {data.sam?.metodologia || 'não informado'}</p>
              </section>
              <section className="ai-card" aria-labelledby="m-som">
                <h2 id="m-som">Mercado que você pode conquistar (SOM)</h2>
                <p className="kpi__value">{data.som?.valor || '—'}</p>
                <p className="muted">Premissa: {data.som?.premissa || 'não informada'}</p>
              </section>
            </div>

            {data.cagr && (
              <section className="ai-card" aria-labelledby="m-cagr">
                <h2 id="m-cagr">Crescimento anual composto (CAGR)</h2>
                <p><span className="kpi__value">{data.cagr.valor || '—'}</span> <span className="muted">Período: {data.cagr.periodo || 'não informado'}</span></p>
              </section>
            )}

            {data.concorrentes && data.concorrentes.length > 0 && (
              <section className="stack stack--sm" aria-labelledby="m-conc">
                <h2 id="m-conc">Concorrentes</h2>
                <ul className="cards-grid">
                  {data.concorrentes.map((c, i) => (
                    <li key={i} className="card card--plain stack stack--sm">
                      <h3>{c.nome} {c.tipo && <span className="badge">{c.tipo}</span>}</h3>
                      {c.diferencial && <p><strong>Diferencial:</strong> {c.diferencial}</p>}
                      {c.tracao && <p><strong>Tração:</strong> {c.tracao}</p>}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="result-grid">
              {data.tendencias && data.tendencias.length > 0 && (
                <section className="ai-card" aria-labelledby="m-tend">
                  <h2 id="m-tend">Tendências</h2>
                  <ul>{data.tendencias.map((t, i) => <li key={i}>{t}</li>)}</ul>
                </section>
              )}
              {(data.regulatorio || data.oportunidade) && (
                <section className="ai-card" aria-labelledby="m-reg">
                  <h2 id="m-reg">Regras e oportunidade</h2>
                  {data.regulatorio && <p><strong>Regras do setor:</strong> {data.regulatorio}</p>}
                  {data.oportunidade && <p><strong>Oportunidade:</strong> {data.oportunidade}</p>}
                </section>
              )}
            </div>

            {data.fontes && data.fontes.length > 0 && (
              <section className="stack stack--sm" aria-labelledby="m-fontes">
                <h2 id="m-fontes">Fontes citadas</h2>
                <ul className="source-list">
                  {data.fontes.map((f, i) => {
                    const href = urlSegura(f.url);
                    return (
                      <li key={i}>
                        {href ? <a href={href} target="_blank" rel="noopener noreferrer">{f.titulo}<span className="sr-only"> (abre em outra aba)</span></a> : f.titulo}
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>
    </PageLayout>
  );
}
