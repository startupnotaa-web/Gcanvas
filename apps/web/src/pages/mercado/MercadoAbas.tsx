import { useId, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Star } from 'lucide-react';
import {
  lerHipoteses,
  type Concorrente, type DadosMercado, type PerfilCliente, type TipoConcorrente,
} from '@gcanvas/shared';
import { Button, buttonClass } from '../../components/Button';
import { routes } from '../../lib/routes';

const novoId = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `m-${Date.now()}-${Math.random().toString(36).slice(2)}`);

function Campo({ label, value, onChange, multiline, placeholder }: { label: string; value: string; onChange: (v: string) => void; multiline?: boolean; placeholder?: string }) {
  const id = useId();
  return (
    <div className="ff">
      <label className="ff__label" htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea id={id} rows={2} defaultValue={value} placeholder={placeholder} onBlur={(e) => e.target.value !== value && onChange(e.target.value)} />
      ) : (
        <input id={id} defaultValue={value} placeholder={placeholder} onBlur={(e) => e.target.value !== value && onChange(e.target.value)} />
      )}
    </div>
  );
}

function CartaoItem({ titulo, onRemove, children }: { titulo: string; onRemove: () => void; children: ReactNode }) {
  return (
    <li className="mk-item">
      <div className="mk-item__head">
        <h3>{titulo}</h3>
        <button type="button" className="icon-btn" aria-label={`Remover ${titulo}`} onClick={onRemove}>
          <Trash2 size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="mk-item__grid">{children}</div>
    </li>
  );
}

export function Concorrentes({ dados, salvar, daPesquisa }: {
  dados: DadosMercado;
  salvar: (d: DadosMercado) => void;
  daPesquisa: { nome: string; tipo?: string; diferencial?: string; tracao?: string }[];
}) {
  const lista = dados.concorrentes;
  const set = (concorrentes: Concorrente[]) => salvar({ ...dados, concorrentes });
  const upd = (i: number, p: Partial<Concorrente>) => set(lista.map((c, j) => (j === i ? { ...c, ...p } : c)));
  const novo = (base: Partial<Concorrente> = {}): Concorrente => ({
    id: novoId(), nome: '', tipo: 'direto', oferta: '', preco: '', pontoForte: '', pontoFraco: '', diferencial: '', fonte: '', ...base,
  });
  const jaTem = new Set(lista.map((c) => c.nome.trim().toLowerCase()));
  const importaveis = daPesquisa.filter((c) => c.nome && !jaTem.has(c.nome.trim().toLowerCase()));
  const importar = () => set([...lista, ...importaveis.map((c) => novo({
    nome: c.nome, oferta: c.diferencial ?? '', pontoForte: c.tracao ?? '', fonte: 'Pesquisa com IA (confira)',
    tipo: /indireto/i.test(c.tipo ?? '') ? 'indireto' : /substitut/i.test(c.tipo ?? '') ? 'substituto' : 'direto',
  }))]);

  return (
    <div className="stack">
      <p className="muted">
        Diretos fazem o mesmo que você; indiretos resolvem o mesmo problema de outro jeito; substitutos são o que o cliente usa
        hoje no lugar de qualquer solução (uma planilha, o WhatsApp, não fazer nada). Investidores desconfiam de quem diz que não tem concorrente.
      </p>
      <div className="cluster">
        <Button variant="primary" onClick={() => set([...lista, novo()])}><Plus size={16} aria-hidden="true" /> Adicionar concorrente</Button>
        {importaveis.length > 0 && (
          <Button onClick={importar}>Trazer {importaveis.length} da pesquisa com IA</Button>
        )}
      </div>
      {lista.length === 0 ? (
        <p className="muted">Nenhum concorrente cadastrado ainda.</p>
      ) : (
        <ul className="mk-list">
          {lista.map((c, i) => (
            <CartaoItem key={c.id} titulo={c.nome || `Concorrente ${i + 1}`} onRemove={() => set(lista.filter((_, j) => j !== i))}>
              <Campo label="Nome" value={c.nome} onChange={(nome) => upd(i, { nome })} />
              <TipoSelect value={c.tipo} onChange={(tipo) => upd(i, { tipo })} />
              <Campo label="O que oferece e para quem" value={c.oferta} onChange={(oferta) => upd(i, { oferta })} multiline />
              <Campo label="Preço" value={c.preco} onChange={(preco) => upd(i, { preco })} placeholder="Ex.: R$ 99 por mês" />
              <Campo label="Ponto forte" value={c.pontoForte} onChange={(pontoForte) => upd(i, { pontoForte })} multiline />
              <Campo label="Ponto fraco" value={c.pontoFraco} onChange={(pontoFraco) => upd(i, { pontoFraco })} multiline />
              <Campo label="Como você se diferencia dele" value={c.diferencial} onChange={(diferencial) => upd(i, { diferencial })} multiline />
              <Campo label="Fonte" value={c.fonte} onChange={(fonte) => upd(i, { fonte })} placeholder="Site, entrevista, relatório" />
            </CartaoItem>
          ))}
        </ul>
      )}
      {lista.length >= 2 && <Comparativo lista={lista} />}
    </div>
  );
}

function TipoSelect({ value, onChange }: { value: TipoConcorrente; onChange: (v: TipoConcorrente) => void }) {
  const id = useId();
  return (
    <div className="ff">
      <label className="ff__label" htmlFor={id}>Tipo</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as TipoConcorrente)}>
        <option value="direto">Direto</option>
        <option value="indireto">Indireto</option>
        <option value="substituto">Substituto</option>
      </select>
    </div>
  );
}

function Comparativo({ lista }: { lista: Concorrente[] }) {
  return (
    <section className="stack stack--sm" aria-label="Comparativo de concorrentes">
      <h3 className="hip-h3">Comparativo</h3>
      <div className="fin-table-wrap">
        <table className="fin-table">
          <thead>
            <tr><th scope="col">Concorrente</th><th scope="col">Tipo</th><th scope="col">Preço</th><th scope="col">Ponto fraco</th><th scope="col">Seu diferencial</th></tr>
          </thead>
          <tbody>
            {lista.map((c) => (
              <tr key={c.id}>
                <th scope="row">{c.nome || '—'}</th>
                <td>{c.tipo}</td>
                <td>{c.preco || '—'}</td>
                <td>{c.pontoFraco || '—'}</td>
                <td>{c.diferencial || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function Perfis({ dados, salvar }: { dados: DadosMercado; salvar: (d: DadosMercado) => void }) {
  const lista = dados.perfis;
  const set = (perfis: PerfilCliente[]) => salvar({ ...dados, perfis });
  const upd = (i: number, p: Partial<PerfilCliente>) => set(lista.map((c, j) => (j === i ? { ...c, ...p } : c)));
  return (
    <div className="stack">
      <p className="muted">
        Um perfil descreve um grupo de clientes concreto o bastante para você saber onde encontrá-lo amanhã. Marque como prioritário o grupo
        com quem você vai começar.
      </p>
      <div>
        <Button variant="primary" onClick={() => set([...lista, { id: novoId(), nome: '', quem: '', dor: '', solucaoAtual: '', decisao: '', tamanho: '', fonte: '', prioritario: lista.length === 0 }])}>
          <Plus size={16} aria-hidden="true" /> Adicionar perfil de cliente
        </Button>
      </div>
      {lista.length === 0 ? (
        <p className="muted">Nenhum perfil cadastrado ainda.</p>
      ) : (
        <ul className="mk-list">
          {lista.map((p, i) => (
            <CartaoItem key={p.id} titulo={p.nome || `Perfil ${i + 1}`} onRemove={() => set(lista.filter((_, j) => j !== i))}>
              <Campo label="Nome do perfil" value={p.nome} onChange={(nome) => upd(i, { nome })} placeholder="Ex.: Cooperativas de laranja com técnico de campo" />
              <div className="ff">
                <span className="ff__label">Prioridade</span>
                <button type="button" className="hip-chip" aria-pressed={p.prioritario} onClick={() => upd(i, { prioritario: !p.prioritario })}>
                  <Star size={14} aria-hidden="true" /> {p.prioritario ? 'Prioritário' : 'Marcar como prioritário'}
                </button>
              </div>
              <Campo label="Quem são" value={p.quem} onChange={(quem) => upd(i, { quem })} multiline />
              <Campo label="Qual é a dor" value={p.dor} onChange={(dor) => upd(i, { dor })} multiline />
              <Campo label="Como resolvem hoje" value={p.solucaoAtual} onChange={(solucaoAtual) => upd(i, { solucaoAtual })} multiline />
              <Campo label="Quem decide e quem paga" value={p.decisao} onChange={(decisao) => upd(i, { decisao })} multiline />
              <Campo label="Quantos existem" value={p.tamanho} onChange={(tamanho) => upd(i, { tamanho })} placeholder="Ex.: 120 cooperativas na Bahia" />
              <Campo label="Fonte do número" value={p.fonte} onChange={(fonte) => upd(i, { fonte })} placeholder="Ex.: IBGE, OCB, sindicato" />
            </CartaoItem>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Entrevistas({ projectId, camposHipoteses }: { projectId: string; camposHipoteses: unknown }) {
  const hipoteses = lerHipoteses(camposHipoteses).filter((h) => !h.pendente);
  const entrevistas = hipoteses.flatMap((h) => h.evidencias.filter((e) => e.tipo === 'entrevista').map((e) => ({ ...e, hipotese: h.texto })));
  const emTeste = hipoteses.filter((h) => h.status === 'em_teste' || h.status === 'nao_testada');
  return (
    <div className="stack">
      <p className="muted">
        A pesquisa de mercado estima; as entrevistas confirmam. Cada entrevista fica registrada como evidência de uma hipótese, no
        Quadro de Hipóteses, onde a IA também gera o roteiro de perguntas.
      </p>
      <div className="kpis fin-kpis">
        <div className="kpi"><span className="kpi__label">Entrevistas registradas</span><span className="kpi__value">{entrevistas.length}</span></div>
        <div className="kpi"><span className="kpi__label">Hipóteses esperando teste</span><span className="kpi__value">{emTeste.length}</span></div>
      </div>
      <div><Link className={buttonClass('primary')} to={routes.hipoteses(projectId)}>Abrir o Quadro de Hipóteses</Link></div>
      {entrevistas.length > 0 && (
        <ul className="hip-evidencias">
          {[...entrevistas].sort((a, b) => b.data.localeCompare(a.data)).slice(0, 12).map((e) => (
            <li key={e.id}>
              <p className="hip-ev__head"><strong>{e.data.split('-').reverse().join('/')}</strong> · sobre "{e.hipotese}"</p>
              <p>{e.resumo}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
