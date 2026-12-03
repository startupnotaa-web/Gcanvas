import { useId, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, Sparkles, Check, X, Link as LinkIcon } from 'lucide-react';
import {
  CATEGORIAS_HIPOTESE, MODULO_HIPOTESES, STATUS_HIPOTESE, lerHipoteses, pctHipoteses, resumirHipoteses,
  type CategoriaHipotese, type Evidencia, type Hipotese, type StatusHipotese, type TipoEvidencia,
} from '@gcanvas/shared';
import { api } from '../../lib/api';
import { PageLayout } from '../../components/PageLayout';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Badge';
import { Drawer } from '../../components/Drawer';
import { Notice } from '../../components/Notice';
import { LatticeLoader } from '../../components/LatticeLoader';
import { useToast } from '../../components/Toast';
import { useProjectStore } from '../../store/useProjectStore';
import { MetodoReferencias } from '../../components/MetodoReferencias';

const EMPTY: Record<string, any> = {};
const hoje = () => new Date().toISOString().slice(0, 10);
const novoId = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `h-${Date.now()}-${Math.random().toString(36).slice(2)}`);
const nomeCategoria = (c: CategoriaHipotese) => CATEGORIAS_HIPOTESE.find((x) => x.id === c)?.nome ?? 'Outra';
const erroIa = (err: any) => err?.response?.data?.error?.message || err?.response?.data?.message || 'A IA não respondeu agora. Tente de novo em 1 minuto.';

const TIPOS_EVIDENCIA: { id: TipoEvidencia; nome: string }[] = [
  { id: 'entrevista', nome: 'Entrevista' },
  { id: 'teste', nome: 'Teste ou protótipo' },
  { id: 'venda', nome: 'Venda ou pré-venda' },
  { id: 'dado', nome: 'Dado ou pesquisa' },
  { id: 'outro', nome: 'Outro' },
];

const STATUS_BADGE: Record<StatusHipotese, 'neutral' | 'warn' | 'ok' | 'error'> = {
  nao_testada: 'neutral', em_teste: 'warn', validada: 'ok', invalidada: 'error',
};
const STATUS_NOME: Record<StatusHipotese, string> = { nao_testada: 'Não testada', em_teste: 'Em teste', validada: 'Validada', invalidada: 'Descartada' };

interface Roteiro { perguntas: string[]; evitar: string[]; sinais: string[] }
interface Leitura { aFavor: string[]; contra: string[]; lacunas: string[]; leitura: string }

export function QuadroHipoteses() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const campos = useProjectStore((s) => s.modules[MODULO_HIPOTESES]?.campos) ?? EMPTY;
  const updateFields = useProjectStore((s) => s.updateFields);
  const lista = useMemo(() => lerHipoteses(campos), [campos]);
  const resumo = resumirHipoteses(lista);
  const [abertaId, setAbertaId] = useState<string | null>(null);
  const [criando, setCriando] = useState(false);
  const [sugerindo, setSugerindo] = useState(false);
  const [filtro, setFiltro] = useState<CategoriaHipotese | 'todas'>('todas');

  const salvar = (nova: Hipotese[]) => updateFields(MODULO_HIPOTESES, { lista: nova }, pctHipoteses(nova));
  const atualizar = (hid: string, parcial: Partial<Hipotese>) => salvar(lista.map((h) => (h.id === hid ? { ...h, ...parcial } : h)));
  const remover = (hid: string) => salvar(lista.filter((h) => h.id !== hid));

  const sugerir = async () => {
    setSugerindo(true);
    try {
      const { data } = await api.post(`/projects/${id}/hipoteses/sugerir`);
      const novas: Hipotese[] = (data.sugestoes ?? []).map((s: any) => ({
        id: novoId(), texto: s.texto, categoria: s.categoria, origem: s.origem || undefined, status: 'nao_testada',
        experimento: s.experimento, criterio: s.criterio, meta: 0, evidencias: [], sugeridaPelaIa: true, pendente: true, criadaEm: hoje(),
      }));
      if (!novas.length) toast.show({ kind: 'info', text: 'A IA não encontrou hipóteses novas. Preencha mais módulos e tente de novo.' });
      else {
        salvar([...lista, ...novas]);
        toast.show({ kind: 'ok', text: `${novas.length} sugestões adicionadas para você revisar.` });
      }
    } catch (err) {
      toast.show({ kind: 'error', text: erroIa(err) });
    } finally {
      setSugerindo(false);
    }
  };

  const visiveis = lista.filter((h) => filtro === 'todas' || h.categoria === filtro);
  const aberta = lista.find((h) => h.id === abertaId) ?? null;
  const idFiltro = useId();

  return (
    <PageLayout
      title="Quadro de Hipóteses"
      lede="O que você supõe sobre o negócio, como vai testar e o que descobriu. Quem decide se uma hipótese foi validada é você, com base nas evidências."
      meta={<MetodoReferencias moduloId="hipoteses" />}
      actions={
        <>
          <Button onClick={sugerir} disabled={sugerindo}>
            {sugerindo ? <LatticeLoader size={16} label="" /> : <Sparkles size={16} aria-hidden="true" />} Sugerir com IA
          </Button>
          <Button variant="primary" onClick={() => setCriando(true)}>
            <Plus size={16} aria-hidden="true" /> Nova hipótese
          </Button>
        </>
      }
    >
      <ul className="hip-resumo" aria-label="Resumo">
        <li><strong className="num">{resumo.total}</strong> hipóteses</li>
        <li><strong className="num">{resumo.porStatus.validada}</strong> validadas</li>
        <li><strong className="num">{resumo.evidencias}</strong> evidências registradas</li>
        <li><strong className="num">{resumo.pivos}</strong> mudanças de rumo documentadas</li>
      </ul>

      <div className="hip-filtros" role="group" aria-labelledby={idFiltro}>
        <span id={idFiltro} className="sr-only">Filtrar por categoria</span>
        {[{ id: 'todas' as const, nome: 'Todas' }, ...CATEGORIAS_HIPOTESE].map((c) => (
          <button key={c.id} type="button" className="hip-chip" aria-pressed={filtro === c.id} onClick={() => setFiltro(c.id)}>
            {c.nome}
          </button>
        ))}
      </div>

      {lista.length === 0 ? (
        <div className="empty">
          <p className="empty__title">Nenhuma hipótese ainda</p>
          <p className="empty__text">Comece pela suposição que, se estiver errada, derruba o negócio. Ou peça sugestões à IA a partir do que você já escreveu nos módulos.</p>
        </div>
      ) : (
        <div className="hip-board">
          {STATUS_HIPOTESE.map((col) => {
            const itens = visiveis.filter((h) => h.status === col.id);
            return (
              <section key={col.id} className={`hip-col hip-col--${col.id}`} aria-label={col.nome}>
                <h2 className="hip-col__title">{col.nome} <span className="num">· {itens.length}</span></h2>
                <ul className="hip-col__list">
                  {itens.map((h) => (
                    <li key={h.id}>
                      {h.pendente ? (
                        <div className="hip-card hip-card--ia">
                          <span className="hip-card__cat hip-card__cat--ia">Sugerida pela IA · {nomeCategoria(h.categoria)}</span>
                          <p className="hip-card__texto">{h.texto}</p>
                          {h.experimento && <p className="hip-card__meta">Teste: {h.experimento}</p>}
                          <div className="cluster">
                            <Button size="sm" onClick={() => atualizar(h.id, { pendente: false })}><Check size={14} aria-hidden="true" /> Aceitar</Button>
                            <Button size="sm" variant="ghost" onClick={() => remover(h.id)}><X size={14} aria-hidden="true" /> Descartar sugestão</Button>
                          </div>
                        </div>
                      ) : (
                        <button type="button" className="hip-card" onClick={() => setAbertaId(h.id)}>
                          <span className="hip-card__cat">{nomeCategoria(h.categoria)}</span>
                          <span className={`hip-card__texto ${h.status === 'invalidada' ? 'hip-card__texto--off' : ''}`}>{h.texto}</span>
                          <span className="hip-card__meta">
                            {h.evidencias.length} {h.evidencias.length === 1 ? 'evidência' : 'evidências'}
                            {h.meta > 0 && ` · meta ${h.meta}`}
                            {h.status === 'invalidada' && h.aprendizado ? ' · virou mudança de rumo' : ''}
                          </span>
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {criando && (
        <NovaHipotese
          onCancel={() => setCriando(false)}
          onCreate={(h) => {
            salvar([...lista, h]);
            setCriando(false);
            setAbertaId(h.id);
          }}
        />
      )}

      {aberta && (
        <DetalheHipotese
          key={aberta.id}
          projectId={id!}
          hipotese={aberta}
          onClose={() => setAbertaId(null)}
          onChange={(p) => atualizar(aberta.id, p)}
          onRemove={() => {
            remover(aberta.id);
            setAbertaId(null);
          }}
        />
      )}
    </PageLayout>
  );
}

function NovaHipotese({ onCancel, onCreate }: { onCancel: () => void; onCreate: (h: Hipotese) => void }) {
  const [texto, setTexto] = useState('');
  const [categoria, setCategoria] = useState<CategoriaHipotese>('problema');
  const idT = useId();
  const idC = useId();
  const pronto = texto.trim().length >= 5;
  return (
    <Drawer
      open
      onClose={onCancel}
      title="Nova hipótese"
      footer={
        <div className="cluster">
          <Button variant="primary" disabled={!pronto} onClick={() => onCreate({
            id: novoId(), texto: texto.trim(), categoria, status: 'nao_testada', experimento: '', criterio: '', meta: 0, evidencias: [], criadaEm: hoje(),
          })}>Criar hipótese</Button>
          <Button variant="ghost" onClick={onCancel}>Cancelar</Button>
        </div>
      }
    >
      <div className="form">
        <div className="ff">
          <label className="ff__label" htmlFor={idT}>O que você supõe?</label>
          <p className="ff__hint">Uma frase sobre o mundo real que pode ser verdadeira ou falsa. Ex.: "Cooperativas perdem parte da safra por perceber pragas tarde".</p>
          <textarea id={idT} rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} />
        </div>
        <div className="ff">
          <label className="ff__label" htmlFor={idC}>Sobre o quê?</label>
          <select id={idC} value={categoria} onChange={(e) => setCategoria(e.target.value as CategoriaHipotese)}>
            {CATEGORIAS_HIPOTESE.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </div>
      </div>
    </Drawer>
  );
}

function DetalheHipotese({ projectId, hipotese: h, onClose, onChange, onRemove }: {
  projectId: string;
  hipotese: Hipotese;
  onClose: () => void;
  onChange: (p: Partial<Hipotese>) => void;
  onRemove: () => void;
}) {
  const toast = useToast();
  const ids = { texto: useId(), exp: useId(), crit: useId(), meta: useId(), apr: useId(), cat: useId() };
  const [roteiro, setRoteiro] = useState<Roteiro | null>(null);
  const [leitura, setLeitura] = useState<Leitura | null>(null);
  const [carregando, setCarregando] = useState<'roteiro' | 'leitura' | null>(null);
  const [addEvidencia, setAddEvidencia] = useState(false);

  const pedirRoteiro = async () => {
    setCarregando('roteiro');
    try {
      const { data } = await api.post(`/projects/${projectId}/hipoteses/roteiro`, { hipotese: h.texto, experimento: h.experimento });
      setRoteiro(data);
    } catch (err) {
      toast.show({ kind: 'error', text: erroIa(err) });
    } finally {
      setCarregando(null);
    }
  };

  const pedirLeitura = async () => {
    setCarregando('leitura');
    try {
      const { data } = await api.post(`/projects/${projectId}/hipoteses/resumir`, {
        hipotese: h.texto,
        criterio: h.criterio,
        evidencias: h.evidencias.map((e) => ({ tipo: e.tipo, resumo: e.resumo })),
      });
      setLeitura(data);
    } catch (err) {
      toast.show({ kind: 'error', text: erroIa(err) });
    } finally {
      setCarregando(null);
    }
  };

  const decidir = (status: StatusHipotese) => onChange({ status, decididaEm: status === 'validada' || status === 'invalidada' ? hoje() : undefined });

  return (
    <Drawer open onClose={onClose} title="Hipótese" footer={
      <div className="cluster">
        {h.status !== 'validada' && <Button variant="primary" onClick={() => decidir('validada')} disabled={h.evidencias.length === 0}><Check size={16} aria-hidden="true" /> Marcar como validada</Button>}
        {h.status !== 'invalidada' && <Button variant="danger" onClick={() => decidir('invalidada')} disabled={h.evidencias.length === 0}><X size={16} aria-hidden="true" /> Descartar hipótese</Button>}
        {(h.status === 'validada' || h.status === 'invalidada') && <Button variant="ghost" onClick={() => decidir('em_teste')}>Voltar para em teste</Button>}
      </div>
    }>
      <div className="form">
        <p><Badge variant={STATUS_BADGE[h.status]}>{STATUS_NOME[h.status]}</Badge>{h.origem && <span className="muted"> · nasceu de {h.origem}</span>}</p>
        {h.evidencias.length === 0 && h.status !== 'validada' && h.status !== 'invalidada' && (
          <p className="muted">Para validar ou descartar, registre pelo menos uma evidência.</p>
        )}
        <div className="ff">
          <label className="ff__label" htmlFor={ids.texto}>Hipótese</label>
          <textarea id={ids.texto} rows={2} defaultValue={h.texto} onBlur={(e) => e.target.value.trim() && e.target.value !== h.texto && onChange({ texto: e.target.value.trim() })} />
        </div>
        <div className="ff">
          <label className="ff__label" htmlFor={ids.cat}>Categoria</label>
          <select id={ids.cat} value={h.categoria} onChange={(e) => onChange({ categoria: e.target.value as CategoriaHipotese })}>
            {CATEGORIAS_HIPOTESE.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </div>
        <div className="ff">
          <label className="ff__label" htmlFor={ids.exp}>Como você vai testar?</label>
          <textarea id={ids.exp} rows={2} defaultValue={h.experimento} placeholder="Ex.: 5 entrevistas com técnicos de cooperativas" onBlur={(e) => e.target.value !== h.experimento && onChange({ experimento: e.target.value, status: h.status === 'nao_testada' && e.target.value.trim() ? 'em_teste' : h.status })} />
        </div>
        <div className="ff">
          <label className="ff__label" htmlFor={ids.crit}>O que precisa acontecer para ela ser apoiada?</label>
          <textarea id={ids.crit} rows={2} defaultValue={h.criterio} placeholder="Ex.: 3 de 5 citam perda por praga sem eu perguntar" onBlur={(e) => e.target.value !== h.criterio && onChange({ criterio: e.target.value })} />
        </div>
        <div className="ff">
          <label className="ff__label" htmlFor={ids.meta}>Meta do experimento (quantidade)</label>
          <input id={ids.meta} className="num" inputMode="numeric" defaultValue={h.meta || ''} onBlur={(e) => onChange({ meta: Math.max(0, Math.round(Number(e.target.value.replace(',', '.')) || 0)) })} />
        </div>

        <section className="hip-ia" aria-label="Apoio da IA">
          <Button size="sm" onClick={pedirRoteiro} disabled={carregando !== null}>
            {carregando === 'roteiro' ? <LatticeLoader size={14} label="" /> : <Sparkles size={14} aria-hidden="true" />} Gerar roteiro de entrevista
          </Button>
          {roteiro && (
            <div className="ai-card">
              <p className="hip-ia__title">Perguntas, nesta ordem</p>
              <ol>{roteiro.perguntas.map((p) => <li key={p}>{p}</li>)}</ol>
              {roteiro.evitar.length > 0 && <><p className="hip-ia__title">Evite perguntar</p><ul>{roteiro.evitar.map((p) => <li key={p}>{p}</li>)}</ul></>}
              {roteiro.sinais.length > 0 && <><p className="hip-ia__title">Sinais que apoiam a hipótese</p><ul>{roteiro.sinais.map((p) => <li key={p}>{p}</li>)}</ul></>}
              <p className="muted">Não anote nome, telefone ou e-mail de quem você entrevistar.</p>
            </div>
          )}
        </section>

        <section aria-label="Evidências">
          <div className="module__section-head">
            <h3 className="hip-h3">Evidências · {h.evidencias.length}{h.meta > 0 ? ` de ${h.meta}` : ''}</h3>
            <Button size="sm" onClick={() => setAddEvidencia(true)}><Plus size={14} aria-hidden="true" /> Registrar evidência</Button>
          </div>
          {addEvidencia && (
            <NovaEvidencia
              onCancel={() => setAddEvidencia(false)}
              onSave={(e) => {
                onChange({ evidencias: [...h.evidencias, e], status: h.status === 'nao_testada' ? 'em_teste' : h.status });
                setAddEvidencia(false);
              }}
            />
          )}
          <ul className="hip-evidencias">
            {h.evidencias.map((e, i) => (
              <li key={e.id}>
                <p className="hip-ev__head">
                  <strong>{i + 1}. {TIPOS_EVIDENCIA.find((t) => t.id === e.tipo)?.nome}</strong> · {e.data.split('-').reverse().join('/')}
                  {e.apoia === true && <Badge variant="ok">apoia</Badge>}
                  {e.apoia === false && <Badge variant="error">contraria</Badge>}
                </p>
                <p>{e.resumo}</p>
                {e.link && <a href={e.link} target="_blank" rel="noopener noreferrer"><LinkIcon size={14} aria-hidden="true" /> Abrir documento</a>}
                <button type="button" className="link-btn" onClick={() => onChange({ evidencias: h.evidencias.filter((x) => x.id !== e.id) })}>Remover evidência {i + 1}</button>
              </li>
            ))}
          </ul>
          {h.evidencias.length > 0 && (
            <>
              <Button size="sm" onClick={pedirLeitura} disabled={carregando !== null}>
                {carregando === 'leitura' ? <LatticeLoader size={14} label="" /> : <Sparkles size={14} aria-hidden="true" />} Organizar as evidências
              </Button>
              {leitura && (
                <div className="ai-card">
                  {leitura.aFavor.length > 0 && <><p className="hip-ia__title">A favor</p><ul>{leitura.aFavor.map((p) => <li key={p}>{p}</li>)}</ul></>}
                  {leitura.contra.length > 0 && <><p className="hip-ia__title">Contra</p><ul>{leitura.contra.map((p) => <li key={p}>{p}</li>)}</ul></>}
                  {leitura.lacunas.length > 0 && <><p className="hip-ia__title">Ainda falta saber</p><ul>{leitura.lacunas.map((p) => <li key={p}>{p}</li>)}</ul></>}
                  {leitura.leitura && <p>{leitura.leitura}</p>}
                  <p className="muted">A IA organiza; a decisão é sua.</p>
                </div>
              )}
            </>
          )}
        </section>

        {h.status === 'invalidada' && (
          <div className="ff">
            <label className="ff__label" htmlFor={ids.apr}>O que você aprendeu e o que mudou no negócio?</label>
            <p className="ff__hint">Uma hipótese descartada com aprendizado registrado é uma mudança de rumo documentada.</p>
            <textarea id={ids.apr} rows={3} defaultValue={h.aprendizado ?? ''} onBlur={(e) => e.target.value !== (h.aprendizado ?? '') && onChange({ aprendizado: e.target.value })} />
          </div>
        )}

        <Notice kind="info" title="Sem dados pessoais">
          Registre o que observou, não quem disse. O conteúdo enviado à IA nesta fase de testes pode ser usado pelo provedor do serviço.
        </Notice>
        <div><Button variant="ghost" onClick={onRemove}>Excluir hipótese</Button></div>
      </div>
    </Drawer>
  );
}

function NovaEvidencia({ onCancel, onSave }: { onCancel: () => void; onSave: (e: Evidencia) => void }) {
  const [tipo, setTipo] = useState<TipoEvidencia>('entrevista');
  const [data, setData] = useState(hoje());
  const [resumo, setResumo] = useState('');
  const [link, setLink] = useState('');
  const [apoia, setApoia] = useState<'sim' | 'nao' | 'indefinido'>('indefinido');
  const ids = { tipo: useId(), data: useId(), resumo: useId(), link: useId(), apoia: useId() };
  const linkOk = !link || /^https?:\/\//i.test(link);
  return (
    <div className="hip-nova-ev">
      <div className="grid-2">
        <div className="ff">
          <label className="ff__label" htmlFor={ids.tipo}>Tipo</label>
          <select id={ids.tipo} value={tipo} onChange={(e) => setTipo(e.target.value as TipoEvidencia)}>
            {TIPOS_EVIDENCIA.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
          </select>
        </div>
        <div className="ff">
          <label className="ff__label" htmlFor={ids.data}>Data</label>
          <input id={ids.data} type="date" value={data} onChange={(e) => setData(e.target.value)} />
        </div>
      </div>
      <div className="ff">
        <label className="ff__label" htmlFor={ids.resumo}>O que você observou?</label>
        <textarea id={ids.resumo} rows={3} value={resumo} onChange={(e) => setResumo(e.target.value)} placeholder="Ex.: Perdeu 20% da última safra de laranja; só percebeu a praga quando já tinha espalhado." />
      </div>
      <div className="ff">
        <label className="ff__label" htmlFor={ids.link}>Link de um documento (opcional)</label>
        <input id={ids.link} type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" />
        {!linkOk && <p className="ff__error">Use um endereço que comece com https://</p>}
      </div>
      <div className="ff">
        <label className="ff__label" htmlFor={ids.apoia}>Essa evidência apoia a hipótese?</label>
        <select id={ids.apoia} value={apoia} onChange={(e) => setApoia(e.target.value as typeof apoia)}>
          <option value="indefinido">Ainda não sei</option>
          <option value="sim">Apoia</option>
          <option value="nao">Contraria</option>
        </select>
      </div>
      <div className="cluster">
        <Button variant="primary" size="sm" disabled={!resumo.trim() || !linkOk} onClick={() => onSave({
          id: novoId(), tipo, data, resumo: resumo.trim(), link: link.trim() || undefined,
          apoia: apoia === 'indefinido' ? null : apoia === 'sim',
        })}>Salvar evidência</Button>
        <Button variant="ghost" size="sm" onClick={onCancel}>Cancelar</Button>
      </div>
    </div>
  );
}
