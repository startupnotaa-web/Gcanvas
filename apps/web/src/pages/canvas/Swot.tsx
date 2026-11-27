import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { chaveCruzamento, cruzarFofa, limparNotas, MAX_ITENS_FOFA, type NotasFofa, type ParFofa } from '@gcanvas/shared';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { SwotGrid } from '../../components/SwotGrid';
import { Button } from '../../components/Button';
import { Notice } from '../../components/Notice';
import { useProjectStore } from '../../store/useProjectStore';
import { api } from '../../lib/api';

const TEXTOS = ['forcas', 'fraquezas', 'oportunidades', 'ameacas'] as const;
const EMPTY: Record<string, any> = {};

const NOTAS = [
  { v: '', rotulo: '—' },
  { v: '0', rotulo: '0 · sem relação' },
  { v: '1', rotulo: '1 · pouco significativa' },
  { v: '2', rotulo: '2 · significativa' },
  { v: '3', rotulo: '3 · muito significativa' },
];

const fmtPct = (v: number | null) => (v === null ? '—' : `${Math.round(v * 100)}%`);
const sinal = (n: number) => (n > 0 ? `+${n}` : String(n));

/** % do módulo: só os quatro campos de texto contam; as notas são complemento. */
function pctTextos(campos: Record<string, any>) {
  const n = TEXTOS.filter((k) => typeof campos[k] === 'string' && campos[k].trim()).length;
  return Math.round((n / TEXTOS.length) * 100);
}

export function Swot() {
  const { id } = useParams<{ id: string }>();
  const campos = useProjectStore((s) => s.modules.swot?.campos) ?? EMPTY;
  const updateFields = useProjectStore((s) => s.updateFields);
  const notas: NotasFofa = (campos.notas && typeof campos.notas === 'object' ? campos.notas : {}) as NotasFofa;
  const r = useMemo(() => cruzarFofa(campos, notas), [campos, notas]);
  const [estrategias, setEstrategias] = useState<{ par: ParFofa; texto: string }[] | null>(null);
  const [gerando, setGerando] = useState(false);
  const [erroIa, setErroIa] = useState('');

  const salvar = (novos: Record<string, any>) => {
    const prox = { ...campos, ...novos };
    prox.notas = limparNotas(prox, prox.notas);
    updateFields('swot', prox, pctTextos(prox));
  };
  const setTexto = (k: (typeof TEXTOS)[number], v: string) => salvar({ [k]: v });
  const setNota = (a: string, b: string, v: string) => {
    const k = chaveCruzamento(a, b);
    const prox = { ...notas };
    if (v === '') delete prox[k];
    else prox[k] = Number(v);
    salvar({ notas: prox });
  };

  const internos = [...r.itens.forcas.map((t) => ({ t, lado: 'Força' })), ...r.itens.fraquezas.map((t) => ({ t, lado: 'Fraqueza' }))];
  const externos = [...r.itens.oportunidades.map((t) => ({ t, lado: 'Oportunidade' })), ...r.itens.ameacas.map((t) => ({ t, lado: 'Ameaça' }))];
  const temMatriz = internos.length > 0 && externos.length > 0;
  const destaques: ParFofa[] = r.quadrantes
    .filter((q) => q.destaque && q.destaque.nota >= 2)
    .map((q) => ({ quadrante: q.id, interno: q.destaque!.interno, externo: q.destaque!.externo, nota: q.destaque!.nota }));

  const sugerir = async () => {
    setGerando(true);
    setErroIa('');
    try {
      const { data } = await api.post(`/projects/${id}/metodo/fofa/estrategias`, { pares: destaques });
      const lista: string[] = Array.isArray(data?.estrategias) ? data.estrategias : [];
      setEstrategias(destaques.map((par, i) => ({ par, texto: lista[i] ?? '' })));
    } catch (e: any) {
      setErroIa(e?.response?.data?.error?.message || 'A IA não respondeu agora. Suas notas continuam salvas; tente de novo em instantes.');
    } finally {
      setGerando(false);
    }
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="swot"
      moduleName="Avaliação estratégica"
      framework="Análise FOFA com cruzamento pontuado"
      bannerText="A FOFA sozinha é só um inventário. O valor está no cruzamento: dê uma nota a cada força ou fraqueza diante de cada oportunidade ou ameaça e veja onde está a sua vantagem e onde está o seu risco."
    >
      <SwotGrid>
        <Field
          label="O que você faz melhor do que os concorrentes?"
          hint="Força: algo seu, positivo. Exigência básica do mercado não é força. Um item por linha."
          value={campos.forcas || ''}
          onChange={(v) => setTexto('forcas', v)}
        />
        <Field
          label="O que atrapalha você a entregar a sua oferta?"
          hint="Fraqueza: algo seu, negativo. Um item por linha."
          value={campos.fraquezas || ''}
          onChange={(v) => setTexto('fraquezas', v)}
        />
        <Field
          label="Que mudança de fora você pode aproveitar?"
          hint="Oportunidade: algo externo, positivo. Um item por linha."
          value={campos.oportunidades || ''}
          onChange={(v) => setTexto('oportunidades', v)}
        />
        <Field
          label="O que de fora pode inviabilizar o projeto?"
          hint="Ameaça: algo externo, negativo, que você não controla. Um item por linha."
          value={campos.ameacas || ''}
          onChange={(v) => setTexto('ameacas', v)}
        />
      </SwotGrid>

      <section className="module__section" aria-labelledby="fofa-cruz">
        <h2 id="fofa-cruz">Cruzamento da matriz</h2>
        {!temMatriz ? (
          <p className="muted">Escreva pelo menos uma força ou fraqueza e uma oportunidade ou ameaça, um item por linha, para cruzar a matriz.</p>
        ) : (
          <>
            <p className="muted">
              Para cada par, quanto este item interno pesa diante deste item externo? 0 = sem relação, 1 = pouco significativa,
              2 = significativa, 3 = muito significativa. {r.avaliados} de {r.pares} cruzamentos avaliados. Se você reescrever um item, as notas dele recomeçam.
            </p>
            {r.itens.excedentes > 0 && (
              <Notice kind="info" title={`O cruzamento usa os ${MAX_ITENS_FOFA} primeiros itens de cada lado.`}>
                {r.itens.excedentes} {r.itens.excedentes === 1 ? 'item ficou' : 'itens ficaram'} de fora. Deixe no topo de cada campo os itens mais importantes.
              </Notice>
            )}
            <div className="fin-table-wrap">
              <table className="fin-table fofa-table">
                <caption className="sr-only">Notas de cada força ou fraqueza diante de cada oportunidade ou ameaça</caption>
                <thead>
                  <tr>
                    <th scope="col">Interno \ externo</th>
                    {externos.map((e) => (
                      <th key={`${e.lado}-${e.t}`} scope="col" className={e.lado === 'Ameaça' ? 'fofa-col--ameaca' : undefined}>
                        <span className="fofa-lado">{e.lado}</span>
                        {e.t}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {internos.map((i) => (
                    <tr key={`${i.lado}-${i.t}`} className={i.lado === 'Fraqueza' ? 'fofa-row--fraqueza' : undefined}>
                      <th scope="row"><span className="fofa-lado">{i.lado}</span>{i.t}</th>
                      {externos.map((e) => {
                        const k = chaveCruzamento(i.t, e.t);
                        const v = k in notas ? String(notas[k]) : '';
                        return (
                          <td key={k}>
                            <select
                              className="fofa-nota"
                              aria-label={`${i.lado} "${i.t}" diante de ${e.lado.toLowerCase()} "${e.t}"`}
                              value={v}
                              onChange={(ev) => setNota(i.t, e.t, ev.target.value)}
                            >
                              {NOTAS.map((n) => <option key={n.v} value={n.v}>{n.v === '' ? n.rotulo : n.v}</option>)}
                            </select>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {temMatriz && (
        <section className="module__section" aria-labelledby="fofa-res">
          <h2 id="fofa-res">Posicionamento estratégico</h2>
          <div className="kpis fin-kpis">
            <div className="kpi"><span className="kpi__label">Capacidade ofensiva (QI − QIII)</span><span className="kpi__value">{sinal(r.capacidadeOfensiva)}</span></div>
            <div className="kpi"><span className="kpi__label">Capacidade defensiva (QII − QIV)</span><span className="kpi__value">{sinal(r.capacidadeDefensiva)}</span></div>
            <div className="kpi"><span className="kpi__label">Posicionamento estratégico (ofensiva + defensiva)</span><span className={`kpi__value ${r.posicionamento < 0 ? 'kpi__value--neg' : ''}`}>{sinal(r.posicionamento)}</span></div>
          </div>
          <p>{r.leitura}</p>
          <ul className="fofa-quadrantes">
            {r.quadrantes.map((q) => (
              <li key={q.id} className="fofa-quadrante">
                <p className="fofa-quadrante__id">{q.id} · {q.nome}</p>
                <p className="muted">{q.cruzamento}</p>
                <p className="fofa-quadrante__pontos"><span className="num">{q.pontos}</span> pontos · {fmtPct(q.participacao)}</p>
                {q.destaque && (
                  <p className="fofa-quadrante__destaque">Mais forte: “{q.destaque.interno}” × “{q.destaque.externo}” (nota {q.destaque.nota}). {q.orientacao}</p>
                )}
              </li>
            ))}
          </ul>

          <div className="hip-ia">
            <Button onClick={sugerir} disabled={gerando || destaques.length === 0}>
              <Sparkles size={16} aria-hidden="true" /> {gerando ? 'Escrevendo estratégias…' : 'Sugerir estratégias com IA'}
            </Button>
            <p className="ff__hint">
              {destaques.length === 0
                ? 'Dê nota 2 ou 3 a pelo menos um cruzamento para pedir sugestões.'
                : `A IA escreve uma estratégia para o cruzamento mais forte de cada quadrante (${destaques.length}). Ela não muda as suas notas.`}
            </p>
            {erroIa && <Notice kind="error" title="As estratégias não foram geradas">{erroIa}</Notice>}
            {estrategias && (
              <div className="ai-card" aria-live="polite">
                <p className="hip-ia__title"><span className="ai-mark">Sugestões da IA</span> para os cruzamentos mais fortes</p>
                <ul className="fofa-estrategias">
                  {estrategias.map(({ par, texto }) => (
                    <li key={`${par.quadrante}-${par.interno}-${par.externo}`}>
                      <p className="muted">{par.quadrante}: “{par.interno}” × “{par.externo}”</p>
                      <p>{texto || 'Sem sugestão para este cruzamento.'}</p>
                    </li>
                  ))}
                </ul>
                <p className="ff__hint">São pontos de partida. Leve o que fizer sentido para o seu plano de ação.</p>
              </div>
            )}
          </div>
        </section>
      )}
    </ModuleLayout>
  );
}
