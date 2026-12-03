import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { api } from '../../lib/api';
import { formatDate } from '../../lib/labels';
import { Button } from '../../components/Button';
import { FormField } from '../../components/FormField';
import { LatticeLoader } from '../../components/LatticeLoader';
import { Notice } from '../../components/Notice';
import { PageLayout } from '../../components/PageLayout';
import { useToast } from '../../components/Toast';
import { useProjectStore } from '../../store/useProjectStore';
import {
  MODULO_HIPOTESES, MODULO_MERCADO, lerHipoteses, lerMercado, pctHipoteses, pctMercado, resumoMercado,
  type DadosMercado, type Hipotese,
} from '@gcanvas/shared';
import { Concorrentes, Entrevistas, Perfis } from './MercadoAbas';
import { MetodoReferencias } from '../../components/MetodoReferencias';

const EMPTY: Record<string, any> = {};
type Aba = 'pesquisa' | 'concorrentes' | 'perfis' | 'entrevistas';
const ABAS: { id: Aba; nome: string }[] = [
  { id: 'pesquisa', nome: 'Pesquisa com IA' },
  { id: 'concorrentes', nome: 'Concorrentes' },
  { id: 'perfis', nome: 'Perfis de cliente' },
  { id: 'entrevistas', nome: 'Entrevistas' },
];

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
  const [aba, setAba] = useState<Aba>('pesquisa');
  const camposMercado = useProjectStore((s) => s.modules[MODULO_MERCADO]?.campos) ?? EMPTY;
  const camposHip = useProjectStore((s) => s.modules[MODULO_HIPOTESES]?.campos) ?? EMPTY;
  const updateFields = useProjectStore((s) => s.updateFields);
  const dadosMercado = lerMercado(camposMercado);
  const salvarMercado = (d: DadosMercado) => updateFields(MODULO_MERCADO, { ...d, ...resumoMercado(d) }, pctMercado(d));

  /** Um número de mercado é uma estimativa: vira hipótese para ser confirmada com evidência. */
  const virarHipotese = (rotulo: string, valor?: string, detalhe?: string) => {
    if (!valor) return;
    const atuais = lerHipoteses(camposHip);
    const texto = `${rotulo}: ${valor}${detalhe ? ` (${detalhe})` : ''}`.slice(0, 300);
    if (atuais.some((h) => h.texto === texto)) {
      toast.show({ kind: 'info', text: 'Essa hipótese já está no seu quadro.' });
      return;
    }
    const nova: Hipotese = {
      id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `h-${Date.now()}`,
      texto, categoria: 'mercado', origem: `Pesquisa de mercado · ${rotulo}`, status: 'nao_testada',
      experimento: '', criterio: '', meta: 0, evidencias: [], criadaEm: new Date().toISOString().slice(0, 10),
    };
    const lista = [...atuais, nova];
    updateFields(MODULO_HIPOTESES, { lista }, pctHipoteses(lista));
    toast.show({ kind: 'ok', text: 'Adicionada ao Quadro de Hipóteses.' });
  };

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
      lede="Quem são seus clientes, quantos existem, com quem você compete e o que as entrevistas confirmaram."
      meta={<MetodoReferencias moduloId="mercado" />}
    >
      <div className="tabs" role="tablist" aria-label="Partes do módulo Mercado">
        {ABAS.map((a) => (
          <button key={a.id} type="button" role="tab" id={`mk-tab-${a.id}`} aria-selected={aba === a.id} aria-controls="mk-painel" className="tabs__tab" onClick={() => setAba(a.id)}>
            {a.nome}
          </button>
        ))}
      </div>
      <div id="mk-painel" role="tabpanel" aria-labelledby={`mk-tab-${aba}`} className="mk-painel">
      {aba === 'concorrentes' && <Concorrentes dados={dadosMercado} salvar={salvarMercado} daPesquisa={data?.concorrentes ?? []} />}
      {aba === 'perfis' && <Perfis dados={dadosMercado} salvar={salvarMercado} />}
      {aba === 'entrevistas' && <Entrevistas projectId={id!} camposHipoteses={camposHip} />}
      {aba === 'pesquisa' && (
      <div className="stack">
        <p className="muted">A IA pesquisa na internet o tamanho do seu mercado, os concorrentes e as tendências, e cita as fontes. Os números são estimativas: transforme os que importam em hipóteses e confirme com evidência.</p>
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
                <LatticeLoader size={20} label="Pesquisando o mercado…" /> Buscando fontes e montando a análise. Pode levar até 1 minuto.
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
                {data.tam?.valor && <Button size="sm" onClick={() => virarHipotese('TAM', data.tam?.valor, data.tam?.fonte)}>Transformar em hipótese</Button>}
                <p className="muted">Fonte: {data.tam?.fonte || 'não informada'}</p>
              </section>
              <section className="ai-card" aria-labelledby="m-sam">
                <h2 id="m-sam">Mercado que você atende (SAM)</h2>
                <p className="kpi__value">{data.sam?.valor || '—'}</p>
                {data.sam?.valor && <Button size="sm" onClick={() => virarHipotese('SAM', data.sam?.valor, data.sam?.metodologia)}>Transformar em hipótese</Button>}
                <p className="muted">Como foi calculado: {data.sam?.metodologia || 'não informado'}</p>
              </section>
              <section className="ai-card" aria-labelledby="m-som">
                <h2 id="m-som">Mercado que você pode conquistar (SOM)</h2>
                <p className="kpi__value">{data.som?.valor || '—'}</p>
                {data.som?.valor && <Button size="sm" onClick={() => virarHipotese('SOM', data.som?.valor, data.som?.premissa)}>Transformar em hipótese</Button>}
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
      )}
      </div>
    </PageLayout>
  );
}
