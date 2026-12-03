import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, Presentation, Sparkles } from 'lucide-react';
import {
  FORMATOS_PITCH,
  NOME_SECAO,
  fatosDoPitch,
  formatoPitch,
  resumirEvidenciasPitch,
  type DestinoLacuna,
  type FormatoPitch,
  type SecaoPitch,
} from '@gcanvas/shared';
import { PageLayout } from '../../components/PageLayout';
import { Button, buttonClass } from '../../components/Button';
import { LatticeLoader } from '../../components/LatticeLoader';
import { Notice } from '../../components/Notice';
import { useToast } from '../../components/Toast';
import { useProjectStore } from '../../store/useProjectStore';
import { api } from '../../lib/api';
import { stepOf } from '../../lib/journey';
import { routes } from '../../lib/routes';
import { MetodoReferencias } from '../../components/MetodoReferencias';

interface Slide {
  numero: number;
  titulo: string;
  bullets?: string[];
  notas?: string;
  dica?: string;
  /** Pitches antigos chamavam a dica de "critica". */
  critica?: string;
}

interface PitchContent {
  formatoId?: string;
  duracaoMin?: number;
  elevatorPitch?: string;
  slides?: Slide[];
  perguntasBanca?: string[];
  fatos?: string[];
  numerosParaConferir?: string[];
  /** Pitches antigos: lacunas apontadas pela IA. */
  slidesGap?: string[];
}

interface Pitch {
  id: string;
  formato: string;
  conteudo?: PitchContent;
  created_at?: string;
}

const GRUPOS: { id: FormatoPitch['grupo']; titulo: string }[] = [
  { id: 'banca', titulo: 'Bancas, editais e eventos' },
  { id: 'investidor', titulo: 'Investidores' },
];

function destinoParaLink(projectId: string, d: DestinoLacuna): string {
  if (d === 'hipoteses') return routes.hipoteses(projectId);
  if (d === 'mercado') return routes.mercado(projectId);
  const [base, modulo] = d.split('/');
  return base === 'pn' ? routes.pn(projectId, modulo) : routes.canvas(projectId, modulo);
}

const NOME_DESTINO: Record<string, string> = {
  hipoteses: 'Quadro de Hipóteses',
  mercado: 'Pesquisa de mercado',
  'canvas/ideacao': 'Ideação',
  'canvas/gerenciais': 'Estrutura de gestão',
  'canvas/kpi': 'Indicadores-chave',
  'pn/pn_marketing': 'Plano de marketing',
  'pn/pn_empresa': 'A empresa',
  'canvas/canvas': 'Síntese do negócio',
  'pn/pn_mercado': 'Análise de mercado',
  'pn/pn_financeiro': 'Plano financeiro',
};

export function PitchGenerator() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const { projectId, loadProject, loadError, modules } = useProjectStore();

  const [selected, setSelected] = useState('banca');
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pitch, setPitch] = useState<Pitch | null>(null);

  useEffect(() => {
    if (id && projectId !== id && !loadError) loadProject(id);
  }, [id, projectId, loadProject, loadError]);

  useEffect(() => {
    api
      .get(`/projects/${id}/pitch`)
      .then((res) => {
        if (res.data && res.data.length > 0) {
          const ultimo: Pitch = res.data[0];
          setPitch(ultimo);
          const f = formatoPitch(ultimo.conteudo?.formatoId ?? ultimo.formato);
          if (f) setSelected(f.id);
        }
      })
      .catch(() => undefined);
  }, [id]);

  const formato = formatoPitch(selected) ?? FORMATOS_PITCH[0];
  // Evidências e lacunas calculadas aqui, sem IA, para a pessoa ver o que sustenta o pitch antes de gerar.
  const evidencias = useMemo(() => resumirEvidenciasPitch(modules), [modules]);
  const fatos = useMemo(() => fatosDoPitch(evidencias), [evidencias]);
  const secoesDoFormato = new Set<SecaoPitch>(['sintese', ...formato.estrutura.map((p) => p.secao)]);
  const lacunas = evidencias.lacunas.filter((l) => secoesDoFormato.has(l.secao));

  const handleGenerate = async () => {
    if (!id) return;
    setLoading(true);
    setFailed(false);
    try {
      const res = await api.post(`/projects/${id}/pitch`, { formatId: selected });
      setPitch(res.data);
      toast.show({ kind: 'ok', text: 'Pitch gerado. Confira os slides antes de apresentar.' });
    } catch (err) {
      console.error(err);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const c = pitch?.conteudo;
  const formatoGerado = formatoPitch(c?.formatoId ?? pitch?.formato);
  const hasData = Object.values(modules).some((m) => m.pct_completo > 0);

  return (
    <PageLayout
      title="Pitch"
      stage={stepOf('pitch')?.number}
      lede="O pitch comunica todo o projeto: o problema, o que vocês já provaram e o que buscam. Escolha onde vão apresentar. A IA monta os slides e o roteiro só com o que está nos módulos; a plataforma mostra o que sustenta cada parte e o que a banca vai perguntar."
      meta={<MetodoReferencias moduloId="pitch" />}
    >
      <div className="stack">
        <section aria-labelledby="formato-title" className="stack stack--sm">
          <h2 id="formato-title">1. Onde vocês vão apresentar?</h2>
          {GRUPOS.map((g) => (
            <fieldset key={g.id} className="pitch-grupo">
              <legend>{g.titulo}</legend>
              <div className="choices">
                {FORMATOS_PITCH.filter((f) => f.grupo === g.id).map((f) => (
                  <label key={f.id} className="choice">
                    <input type="radio" name="formato" value={f.id} checked={selected === f.id} onChange={() => setSelected(f.id)} />
                    <span className="choice__mark" aria-hidden="true" />
                    <span className="choice__body">
                      <span className="choice__title">{f.nome}</span>
                      <span className="choice__meta">
                        <span className="num">{f.slidesCount}</span> {f.slidesCount === 1 ? 'slide' : 'slides'} · <span className="num">{f.duracaoMin}</span> min
                      </span>
                      <span className="choice__meta">{f.quandoUsar}</span>
                      {f.referencia && <span className="choice__meta choice__ref">{f.referencia}</span>}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </section>

        <section aria-labelledby="base-title" className="stack stack--sm">
          <h2 id="base-title">2. O que sustenta o seu pitch</h2>
          <p className="muted">
            Calculado pela plataforma a partir do que vocês registraram, sem IA. São os únicos números de validação que
            a IA pode usar nos slides.
          </p>
          <div className="pitch-base">
            <div className="pitch-base__col">
              <h3>Evidências</h3>
              <ul className="pitch-fatos">
                {fatos.map((f) => (
                  <li key={f}><Check size={14} aria-hidden="true" /> <span>{f}</span></li>
                ))}
              </ul>
              {fatos.length <= 1 && (
                <p className="muted">
                  Ainda não há evidências registradas. Registre entrevistas e testes no{' '}
                  <Link to={routes.hipoteses(id!)}>Quadro de Hipóteses</Link>: é o que dá credibilidade ao pitch.
                </p>
              )}
            </div>
            <div className="pitch-base__col">
              <h3>
                O que a banca vai perguntar e ainda não tem resposta{' '}
                <span className="num">({lacunas.length})</span>
              </h3>
              {lacunas.length === 0 ? (
                <p className="muted">Para este formato, os módulos já respondem às perguntas principais.</p>
              ) : (
                <ul className="pitch-lacunas">
                  {lacunas.map((l) => (
                    <li key={l.texto}>
                      <span className="pitch-lacunas__secao">{NOME_SECAO[l.secao]}</span>
                      <span>{l.texto}</span>
                      <Link to={destinoParaLink(id!, l.destino)}>Responder em {NOME_DESTINO[l.destino] ?? l.destino}</Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        <section aria-labelledby="gerar-title" className="stack stack--sm">
          <h2 id="gerar-title">3. Gerar os slides e o roteiro</h2>
          {!hasData && projectId === id && (
            <p className="muted">Nenhum módulo tem conteúdo ainda, então o pitch sairia vazio. Preencha pelo menos a Ideação antes de gerar.</p>
          )}
          {lacunas.length > 0 && (
            <p className="muted">
              Dá para gerar agora: onde faltar algo, o slide vai mostrar “[a completar]”. Responder às perguntas acima antes deixa o pitch mais forte.
            </p>
          )}
          <div className="cluster">
            <Button variant="primary" onClick={handleGenerate} disabled={loading}>
              <Sparkles size={18} aria-hidden="true" /> {loading ? 'Gerando pitch…' : `Gerar pitch: ${formato.nome}`}
            </Button>
            {loading && (
              <span role="status" className="muted">
                <LatticeLoader size={20} label="Gerando o pitch…" /> Montando slides, roteiro e perguntas. Pode levar até 30 segundos.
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
              <h2 id="resultado-title">
                Pitch gerado{formatoGerado ? `: ${formatoGerado.nome}` : ''}
              </h2>
              <Link to={routes.apresentacao(id!, pitch!.id)} className={buttonClass('primary')}>
                <Presentation size={18} aria-hidden="true" /> Apresentar e ensaiar
              </Link>
            </div>
            <p className="ai-caption">
              Gerado pela IA a partir dos seus módulos. É um rascunho: revise, troque palavras e ensaie. Quem avalia o pitch é a banca.
            </p>

            {c.numerosParaConferir && c.numerosParaConferir.length > 0 && (
              <Notice kind="warn" title="Confira estes números antes de apresentar.">
                Eles aparecem nos slides, mas não estão nos seus módulos nem nas evidências registradas:{' '}
                <strong className="num">{c.numerosParaConferir.join(', ')}</strong>. Corrija ou remova o que não tiver fonte.
              </Notice>
            )}

            {c.elevatorPitch && (
              <div className="ai-card">
                <h3>Pitch de 30 segundos</h3>
                <p className="quote">{c.elevatorPitch}</p>
              </div>
            )}

            {c.slides && (
              <>
                <h3>Slides e roteiro</h3>
                <ol className="slides-grid">
                  {c.slides.map((s, i) => {
                    const parte = formatoGerado?.estrutura[i];
                    const dica = s.dica || s.critica;
                    return (
                      <li key={s.numero}>
                        <article className="slide-card">
                          <p className="muted">
                            Slide <span className="num">{s.numero}</span>
                            {parte && <> · {NOME_SECAO[parte.secao]}</>}
                          </p>
                          <h4>{s.titulo}</h4>
                          <ul>{(s.bullets ?? []).map((b, k) => <li key={k} className={b.includes('[a completar') ? 'a-completar' : undefined}>{b}</li>)}</ul>
                          {(s.notas || dica) && (
                            <div className="slide-card__notes">
                              {s.notas && <p><strong>Roteiro de fala:</strong> {s.notas}</p>}
                              {dica && <p><strong className="ai-mark">Dica da IA:</strong> {dica}</p>}
                            </div>
                          )}
                        </article>
                      </li>
                    );
                  })}
                </ol>
              </>
            )}

            {(c.perguntasBanca?.length ?? 0) > 0 && (
              <div className="ai-card">
                <h3>Perguntas prováveis da banca</h3>
                <p className="muted">Ensaie as respostas em equipe. Se uma resposta não estiver nos módulos, o módulo é o lugar de construí-la.</p>
                <ol>{c.perguntasBanca!.map((q) => <li key={q}>{q}</li>)}</ol>
              </div>
            )}

            {!c.perguntasBanca && c.slidesGap && c.slidesGap.length > 0 && (
              <div className="ai-card">
                <h3>O que a IA apontou como lacunas</h3>
                <ul>{c.slidesGap.map((g, i) => <li key={i}>{g}</li>)}</ul>
              </div>
            )}
          </section>
        )}
      </div>
    </PageLayout>
  );
}
