import { useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  EIXOS,
  SITUACAO,
  dossie,
  maturidade,
  metaDoSemestre,
  notasVigentes,
  resumoTurma,
  turmaDemonstracao,
  turmaReal,
  DIAS_PARADO,
  type DadosProjetoReal,
  validarNota,
  type Eixo,
  type NotaMentor,
  type Turma,
} from '@gcanvas/shared';
import { PageLayout } from '../../components/PageLayout';
import { Button } from '../../components/Button';
import { Drawer } from '../../components/Drawer';
import { Notice } from '../../components/Notice';
import { HexLoader } from '../../components/HexLoader';
import { useToast } from '../../components/Toast';
import { api } from '../../lib/api';
import { routes } from '../../lib/routes';

/** Notas lançadas na demonstração ficam só neste navegador. */
const CHAVE = 'gcanvas-incubacao-demo';

function lerExtras(): NotaMentor[] {
  try {
    const bruto = localStorage.getItem(CHAVE);
    const v = bruto ? JSON.parse(bruto) : [];
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function gravarExtras(notas: NotaMentor[]) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(notas));
  } catch {
    /* sem armazenamento: a nota vale só nesta visita */
  }
}

const hoje = () => new Date().toISOString().slice(0, 10);
const dataBr = (iso: string) => iso.split('-').reverse().join('/');

type Modo = 'turma' | 'demo';

/** Painel da turma: a turma real (projetos que convidaram você como mentor) ou a demonstração. */
export function PainelTurma() {
  const [modo, setModo] = useState<Modo>('turma');
  const alternar = (
    <div className="inc-modos" role="group" aria-label="Qual turma mostrar">
      <Button variant={modo === 'turma' ? 'primary' : 'ghost'} aria-pressed={modo === 'turma'} onClick={() => setModo('turma')}>Minha turma</Button>
      <Button variant={modo === 'demo' ? 'primary' : 'ghost'} aria-pressed={modo === 'demo'} onClick={() => setModo('demo')}>Demonstração</Button>
    </div>
  );
  return modo === 'turma' ? <PainelReal alternar={alternar} /> : <PainelDemo alternar={alternar} />;
}

/** Nome da turma no piloto: guardado só neste navegador, até existirem turmas cadastradas. */
const CHAVE_NOME = 'gcanvas-turma-nome';
function lerNome(): string {
  try {
    return localStorage.getItem(CHAVE_NOME) ?? '';
  } catch {
    return '';
  }
}
function gravarNome(nome: string) {
  try {
    if (nome) localStorage.setItem(CHAVE_NOME, nome);
    else localStorage.removeItem(CHAVE_NOME);
  } catch {
    /* sem armazenamento: o nome vale só nesta visita */
  }
}

function NomeTurma({ nome, onChange }: { nome: string; onChange: (n: string) => void }) {
  const [editando, setEditando] = useState(false);
  const [rascunho, setRascunho] = useState(nome);
  const id = useId();
  if (!editando) {
    return (
      <div className="inc-nome">
        <Button size="sm" variant="ghost" onClick={() => { setRascunho(nome); setEditando(true); }}>
          {nome ? 'Mudar o nome da turma' : 'Dar nome à turma'}
        </Button>
      </div>
    );
  }
  const salvar = (e: React.FormEvent) => {
    e.preventDefault();
    onChange(rascunho.trim().slice(0, 80));
    setEditando(false);
  };
  return (
    <form className="inc-nome inc-nome--form" onSubmit={salvar}>
      <label className="ff__label" htmlFor={id}>Nome da turma</label>
      <p className="ff__hint">Ex.: “Startup Lab 2027.1”. Fica salvo só neste navegador; não aparece para outros mentores.</p>
      <div className="cluster">
        <input id={id} value={rascunho} maxLength={80} onChange={(e) => setRascunho(e.target.value)} autoFocus />
        <Button size="sm" variant="primary" type="submit">Salvar</Button>
        <Button size="sm" variant="ghost" onClick={() => setEditando(false)}>Cancelar</Button>
      </div>
    </form>
  );
}

function PainelReal({ alternar }: { alternar: ReactNode }) {
  const toast = useToast();
  const [nome, setNome] = useState(lerNome);
  const mudarNome = (n: string) => {
    setNome(n);
    gravarNome(n);
  };
  const titulo = nome || 'Painel da turma';
  const cabecalho = (
    <>
      {alternar}
      <NomeTurma nome={nome} onChange={mudarNome} />
    </>
  );
  const [dados, setDados] = useState<DadosProjetoReal[] | null>(null);
  const [erro, setErro] = useState('');
  const carregar = () => {
    setErro('');
    api
      .get('/incubacao/projetos')
      .then(({ data }) => setDados(Array.isArray(data) ? data : []))
      .catch(() => setErro('Não foi possível carregar a turma. Tente de novo.'));
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(carregar, []);
  const turma = useMemo(() => (dados ? turmaReal(dados) : null), [dados]);

  const lancar = async (n: NotaMentor) => {
    try {
      await api.post(`/incubacao/projetos/${n.projetoId}/notas`, {
        eixo: n.eixo, nota: n.nota, justificativa: n.justificativa, evidencias: n.evidencias,
      });
      toast.show({ kind: 'ok', text: 'Nota lançada.' });
      carregar();
      return true;
    } catch (e: any) {
      toast.show({ kind: 'error', text: e?.response?.data?.error?.message || 'A nota não foi salva. Tente de novo.' });
      return false;
    }
  };

  if (erro) {
    return (
      <PageLayout title={titulo}>
        {cabecalho}
        <Notice kind="error" title="Turma indisponível" action={<Button size="sm" onClick={carregar}>Tentar de novo</Button>}>{erro}</Notice>
      </PageLayout>
    );
  }
  if (!turma) {
    return (
      <PageLayout title={titulo}>
        {cabecalho}
        <HexLoader label="Carregando a turma…" />
      </PageLayout>
    );
  }
  if (turma.projetos.length === 0) {
    return (
      <PageLayout title={titulo} lede="Acompanhe os projetos de um programa de incubação, com as notas dos mentores nos cinco eixos.">
        {cabecalho}
        <div className="stack">
          <h2>Nenhum projeto na sua turma ainda</h2>
          <p>
            A turma se forma com os projetos que convidaram você como <strong>Mentor</strong>. Peça a cada equipe para,
            no projeto, abrir <strong>Equipe</strong>, gerar um link de convite com o papel Mentor e enviar para você.
            Ao abrir o link e aceitar, o projeto aparece aqui.
          </p>
          <p className="muted">Enquanto isso, veja a demonstração com uma turma fictícia.</p>
        </div>
      </PageLayout>
    );
  }
  return (
    <PainelConteudo
      titulo={titulo}
      turma={turma}
      alternar={cabecalho}
      aviso={null}
      lede={`${turma.projetos.length} ${turma.projetos.length === 1 ? 'projeto' : 'projetos'} que convidaram você como mentor · meta mínima ${metaDoSemestre(turma.semestre)}%`}
      onLancar={lancar}
      real
    />
  );
}

function PainelDemo({ alternar }: { alternar: ReactNode }) {
  const [extras, setExtras] = useState<NotaMentor[]>(lerExtras);
  const turma: Turma = useMemo(() => {
    const t = turmaDemonstracao();
    return { ...t, notas: [...t.notas, ...extras] };
  }, [extras]);
  const lancar = async (n: NotaMentor) => {
    const novas = [...extras, n];
    setExtras(novas);
    gravarExtras(novas);
    return true;
  };
  const restaurar = () => {
    setExtras([]);
    gravarExtras([]);
  };
  return (
    <PainelConteudo
      titulo="Painel da turma"
      turma={turma}
      alternar={alternar}
      lede={`${turma.nome} · ${turma.programa} · etapa ${turma.etapa} de ${turma.totalEtapas} · ${turma.semestre}º semestre, meta mínima ${metaDoSemestre(turma.semestre)}%`}
      aviso={
        <Notice kind="info" title="Demonstração com dados fictícios" action={extras.length > 0 ? <Button size="sm" variant="ghost" onClick={restaurar}>Restaurar demonstração</Button> : undefined}>
          Projetos, mentores e notas desta turma foram inventados para mostrar o Modo Incubação. As notas que você lançar aqui ficam só neste navegador.
        </Notice>
      }
      onLancar={lancar}
      real={false}
    />
  );
}

function PainelConteudo({ titulo, turma, alternar, aviso, lede, onLancar, real }: {
  titulo: string;
  turma: Turma;
  alternar: ReactNode;
  aviso: ReactNode;
  lede: string;
  onLancar: (n: NotaMentor) => Promise<boolean>;
  real: boolean;
}) {
  const meta = metaDoSemestre(turma.semestre);
  const resumo = resumoTurma(turma);
  const [selecionadoBruto, setSelecionado] = useState(turma.projetos[0].id);
  const selecionado = turma.projetos.some((p) => p.id === selecionadoBruto) ? selecionadoBruto : turma.projetos[0].id;
  const [eixo, setEixo] = useState<Eixo>('mercado');
  const [lancando, setLancando] = useState(false);

  const projeto = turma.projetos.find((p) => p.id === selecionado)!;
  const mat = maturidade(turma.notas, projeto.id, meta);
  const vigentes = notasVigentes(turma.notas, projeto.id, eixo);
  const eixoInfo = EIXOS.find((e) => e.id === eixo)!;
  const dos = dossie(turma, projeto.id);

  const parados = real ? turma.projetos.filter((p) => (p.diasSemAtualizar ?? 0) >= DIAS_PARADO).length : null;

  const lancar = async (n: NotaMentor) => {
    if (await onLancar(n)) setLancando(false);
  };

  return (
    <PageLayout
      title={titulo}
      lede={lede}
      actions={<Button onClick={() => window.print()}>Imprimir relatório</Button>}
    >
      {alternar}
      {aviso}

      <div className="kpis inc-kpis">
        <div className="kpi"><span className="kpi__label">Projetos ativos</span><span className="kpi__value">{resumo.ativos}</span></div>
        <div className="kpi"><span className="kpi__label">Na meta do semestre</span><span className="kpi__value">{resumo.naMeta}</span></div>
        <div className="kpi"><span className="kpi__label">Precisam de atenção</span><span className="kpi__value">{resumo.atencao}</span></div>
        <div className="kpi"><span className="kpi__label">{real ? 'Notas lançadas este mês' : 'Mentorias este mês'}</span><span className="kpi__value">{turma.mentoriasNoMes}</span></div>
        {parados !== null && (
          <div className="kpi"><span className="kpi__label">{`Parados há ${DIAS_PARADO} dias ou mais`}</span><span className="kpi__value">{parados}</span></div>
        )}
      </div>

      <div className="inc-grid">
        <section aria-labelledby="inc-tabela">
          <h2 id="inc-tabela" className="sr-only">Maturidade por eixo de cada projeto</h2>
          <div className="fin-table-wrap">
            <table className="fin-table inc-table">
              <caption className="sr-only">Maturidade por eixo de cada projeto da turma. Selecione um projeto para ver o detalhe.</caption>
              <thead>
                <tr>
                  <th scope="col">Projeto</th>
                  {EIXOS.map((e) => <th key={e.id} scope="col" className="num">{e.nome}</th>)}
                  <th scope="col" className="num">Geral</th>
                  <th scope="col">Situação</th>
                </tr>
              </thead>
              <tbody>
                {turma.projetos.map((p) => {
                  const m = maturidade(turma.notas, p.id, meta);
                  const ativo = p.id === selecionado;
                  return (
                    <tr key={p.id} className={ativo ? 'is-selected' : undefined}>
                      <th scope="row">
                        <button type="button" className="link-btn" aria-pressed={ativo} onClick={() => setSelecionado(p.id)}>
                          {p.nome}
                        </button>
                        <span className="inc-setor">{p.setor}</span>
                      </th>
                      {EIXOS.map((e) => {
                        const v = m.eixos[e.id];
                        const fraco = m.eixoFraco === e.id || (v !== null && v < meta - 15);
                        return (
                          <td key={e.id} className={`num ${fraco ? 'inc-fraco' : ''}`}>
                            {v === null ? '—' : `${v}%`}
                            {fraco && <span className="sr-only"> (eixo fraco)</span>}
                          </td>
                        );
                      })}
                      <td className="num"><strong>{m.geral === null ? '—' : `${m.geral}%`}</strong></td>
                      <td>
                        <span className={`badge ${m.situacao === 'na_meta' ? 'badge--ok' : m.situacao === 'sem_notas' ? 'badge--info' : 'badge--warn'}`}>
                          {m.situacao === 'na_meta' ? '✓ ' : '▲ '}{SITUACAO[m.situacao]}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="ff__hint">
            Notas de 1 a 5 lançadas por mentores, convertidas em percentual (5 = 100%). Vale a nota mais recente de cada mentor; eixo sem nota conta como zero na média. A plataforma não atribui notas sozinha.
          </p>
        </section>

        <aside className="inc-detalhe" aria-labelledby="inc-detalhe-titulo">
          <p className="inc-eyebrow">{projeto.setor}</p>
          <h2 id="inc-detalhe-titulo">{projeto.nome}</h2>
          <p>{projeto.resumo}</p>
          {real && (
            <p className="muted">
              {projeto.dono && `Equipe de ${projeto.dono}. `}
              {projeto.estagio && `Estágio comprovado: ${projeto.estagio}. `}
              {projeto.diasSemAtualizar !== undefined && `Última alteração há ${projeto.diasSemAtualizar} ${projeto.diasSemAtualizar === 1 ? 'dia' : 'dias'}.`}{' '}
              <Link to={routes.projeto(projeto.id)}>Abrir o projeto</Link>
            </p>
          )}

          <div className="ff">
            <label className="ff__label" htmlFor="inc-eixo">Eixo</label>
            <select id="inc-eixo" value={eixo} onChange={(e) => setEixo(e.target.value as Eixo)}>
              {EIXOS.map((e) => <option key={e.id} value={e.id}>{e.nome} · {mat.eixos[e.id] === null ? 'sem nota' : `${mat.eixos[e.id]}%`}</option>)}
            </select>
            <p className="ff__hint">{eixoInfo.pergunta}</p>
          </div>

          <h3 className="inc-h3">O que sustenta a nota</h3>
          {vigentes.length === 0 ? (
            <p>Nenhuma nota neste eixo ainda.</p>
          ) : (
            <ul className="inc-notas">
              {vigentes.map((n) => (
                <li key={n.id}>
                  <p><strong>Nota {n.nota} de 5</strong> · {n.mentor} · {dataBr(n.data)}</p>
                  <p>{n.justificativa}</p>
                  <p className="inc-evid">Evidências: {n.evidencias.join('; ')}</p>
                </li>
              ))}
            </ul>
          )}

          <h3 className="inc-h3">{real ? 'Entregáveis do piloto' : `Entregáveis da etapa ${turma.etapa}`}</h3>
          <ul className="inc-entregaveis">
            {projeto.entregaveis.map((e) => (
              <li key={e.nome} className={e.feito ? 'is-done' : undefined}>
                <span aria-hidden="true">{e.feito ? '✓' : '○'}</span> {e.nome}
                <span className="sr-only">{e.feito ? ' (entregue)' : ' (pendente)'}</span>
              </li>
            ))}
          </ul>

          <div className="inc-dossie">
            <h3 className="inc-h3">{dos.titulo}</h3>
            <ul>{dos.linhas.map((l) => <li key={l}>{l}</li>)}</ul>
            <p className="ff__hint">Montado só com o que está registrado na plataforma.</p>
          </div>

          <div className="cluster">
            <Button variant="primary" onClick={() => setLancando(true)}>Lançar nota</Button>
          </div>
        </aside>
      </div>

      {lancando && (
        <LancarNota
          key={`${projeto.id}-${eixo}`}
          projetoId={projeto.id}
          projetoNome={projeto.nome}
          eixoInicial={eixo}
          pedirMentor={!real}
          onCancel={() => setLancando(false)}
          onSave={lancar}
        />
      )}
    </PageLayout>
  );
}

function LancarNota({ projetoId, projetoNome, eixoInicial, pedirMentor, onCancel, onSave }: {
  projetoId: string;
  projetoNome: string;
  eixoInicial: Eixo;
  /** Na turma real o nome vem da conta de quem lança. */
  pedirMentor: boolean;
  onCancel: () => void;
  onSave: (n: NotaMentor) => void | Promise<void>;
}) {
  const [eixo, setEixo] = useState<Eixo>(eixoInicial);
  const [nota, setNota] = useState(0);
  const [justificativa, setJustificativa] = useState('');
  const [evidencias, setEvidencias] = useState('');
  const [mentor, setMentor] = useState('');
  const [tentou, setTentou] = useState(false);
  const ids = { eixo: useId(), just: useId(), evid: useId(), mentor: useId(), erros: useId() };
  const lista = evidencias.split('\n').map((s) => s.trim()).filter(Boolean);
  const erros = validarNota({ nota, justificativa, evidencias: lista, mentor: pedirMentor ? mentor : 'conta' });

  const salvar = () => {
    setTentou(true);
    if (erros.length) return;
    onSave({
      id: `local-${Date.now().toString(36)}`,
      projetoId, eixo, nota, justificativa: justificativa.trim(), evidencias: lista, mentor: mentor.trim(), data: hoje(),
    });
  };

  return (
    <Drawer
      open
      onClose={onCancel}
      title={`Lançar nota · ${projetoNome}`}
      footer={
        <div className="cluster">
          <Button variant="primary" onClick={salvar} aria-describedby={tentou && erros.length ? ids.erros : undefined}>Lançar nota</Button>
          <Button variant="ghost" onClick={onCancel}>Cancelar</Button>
        </div>
      }
    >
      <div className="form">
        {tentou && erros.length > 0 && (
          <div id={ids.erros}>
            <Notice kind="error" title="Falta completar a nota">{erros.join(' ')}</Notice>
          </div>
        )}
        <div className="ff">
          <label className="ff__label" htmlFor={ids.eixo}>Eixo</label>
          <select id={ids.eixo} value={eixo} onChange={(e) => setEixo(e.target.value as Eixo)}>
            {EIXOS.map((e) => <option key={e.id} value={e.id}>{e.nome}</option>)}
          </select>
        </div>
        <fieldset className="ff">
          <legend className="ff__label">Nota</legend>
          <p className="ff__hint">1 = não há evidência · 3 = evidência parcial · 5 = comprovado com dados.</p>
          <div className="inc-radios">
            {[1, 2, 3, 4, 5].map((v) => (
              <label key={v} className="choice">
                <input type="radio" name="inc-nota" value={v} checked={nota === v} onChange={() => setNota(v)} />
                <span className="choice__mark" aria-hidden="true" />
                <span>{v}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="ff">
          <label className="ff__label" htmlFor={ids.just}>Por que esta nota?</label>
          <textarea id={ids.just} rows={3} value={justificativa} onChange={(e) => setJustificativa(e.target.value)} />
        </div>
        <div className="ff">
          <label className="ff__label" htmlFor={ids.evid}>Evidências (uma por linha)</label>
          <p className="ff__hint">Ex.: "12 entrevistas registradas", "relatório do protótipo". Não inclua nomes ou dados pessoais de entrevistados.</p>
          <textarea id={ids.evid} rows={3} value={evidencias} onChange={(e) => setEvidencias(e.target.value)} />
        </div>
        {pedirMentor ? (
          <div className="ff">
            <label className="ff__label" htmlFor={ids.mentor}>Quem está lançando</label>
            <p className="ff__hint">Use a função, como "Mentora de mercado".</p>
            <input id={ids.mentor} value={mentor} onChange={(e) => setMentor(e.target.value)} />
          </div>
        ) : (
          <p className="ff__hint">A nota fica registrada com o seu nome e a data de hoje, guardada no projeto. A equipe não consegue alterá-la.</p>
        )}
      </div>
    </Drawer>
  );
}
