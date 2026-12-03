import { useState, useEffect, useId } from 'react';
import { useParams } from 'react-router-dom';
import { ExternalLink, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
import { api } from '../../lib/api';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { FormField } from '../../components/FormField';
import { LatticeLoader } from '../../components/LatticeLoader';
import { Notice } from '../../components/Notice';
import { PageLayout } from '../../components/PageLayout';

interface Investor {
  nome: string;
  tipo: string;
  estagios: string[];
  setoresFoco: string[];
  ticketMin: number;
  ticketMax: number;
  regiaoFoco: string[];
  criterios: string[];
  portfolioDestaque: string[];
  site: string;
  score: number;
  matches: { estagio: boolean; setor: boolean; ticket: boolean; regiao: boolean };
}

const brl = (v: number) => {
  if (!v) return 'varia';
  if (v >= 1_000_000) return `R$ ${(v / 1_000_000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mi`;
  return `R$ ${Math.round(v / 1000).toLocaleString('pt-BR')} mil`;
};
const urlSegura = (u?: string) => (u && /^https?:\/\//i.test(u) ? u : undefined);

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="dl-row">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function InvestorCard({ inv }: { inv: Investor }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const site = urlSegura(inv.site);
  return (
    <li className="card card--plain investor">
      <button type="button" className="investor__head" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((o) => !o)}>
        <span className="person">
          <span className="person__initial" aria-hidden="true">{inv.nome.charAt(0)}</span>
          <span className="person__text">
            <strong className="investor__name">{inv.nome}</strong>
            <span className="cluster"><Badge>{inv.tipo}</Badge>{inv.matches.setor && <Badge variant="ok">Atua no seu setor</Badge>}</span>
          </span>
        </span>
        {open ? <ChevronUp size={20} aria-hidden="true" /> : <ChevronDown size={20} aria-hidden="true" />}
        <span className="sr-only">{open ? 'Recolher detalhes' : 'Ver detalhes'}</span>
      </button>
      {open && (
        <div id={panelId} className="investor__body">
          <dl className="dl">
            <Row label="Estágios">{inv.estagios.join(', ')}</Row>
            <Row label="Setores">{inv.setoresFoco.join(', ')}</Row>
            <Row label="Cheque">{brl(inv.ticketMin)} a {brl(inv.ticketMax)}</Row>
            <Row label="Regiões">{inv.regiaoFoco.join(', ')}</Row>
            <Row label="O que procura">{inv.criterios.join(' · ')}</Row>
            <Row label="Portfólio">{inv.portfolioDestaque.join(', ')}</Row>
          </dl>
          {site && (
            <a href={site} target="_blank" rel="noopener noreferrer" className="investor__site">
              Visitar o site <ExternalLink size={14} aria-hidden="true" /><span className="sr-only"> (abre em outra aba)</span>
            </a>
          )}
        </div>
      )}
    </li>
  );
}

/**
 * Lista de investidores. É uma lista FIXA de {n} fundos, aceleradoras e órgãos de fomento mantida pelo
 * gcanvas (não é atualizada). O backend calcula uma pontuação, mas o critério de estágio nunca bate
 * ("Ideacao" × "Ideação") e o de valor buscado lê um campo que o painel não grava; por isso a tela
 * NÃO mostra a pontuação nem esses dois indicadores, só o que é confiável: o setor.
 */
export function InvestidoresMatching() {
  const { id } = useParams<{ id: string }>();
  const [investors, setInvestors] = useState<Investor[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [tipo, setTipo] = useState('todos');
  const [busca, setBusca] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setFailed(false);
      const { data } = await api.get(`projects/${id}/investor-matching`);
      setInvestors(data);
    } catch (err) {
      console.error(err);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const tipos = [...new Set(investors.map((i) => i.tipo))];
  const lista = investors.filter((i) => (tipo === 'todos' || i.tipo === tipo) && (!busca || i.nome.toLowerCase().includes(busca.toLowerCase())));

  return (
    <PageLayout title="Investidores" lede="Fundos, aceleradoras e órgãos de fomento que atuam em estágios e setores parecidos com os do seu projeto.">
      <div className="stack">
        <Notice kind="info" title={`Lista fixa de ${investors.length || 11} investidores, mantida pelo gcanvas.`}>
          Ela não é atualizada e o alinhamento com o seu projeto é uma estimativa simples, só pelo setor. Confira os critérios no site de cada um antes de procurar.
        </Notice>

        {loading && (
          <p role="status" className="muted">
            <LatticeLoader size={20} label="Carregando investidores…" /> Carregando investidores…
          </p>
        )}
        {failed && (
          <Notice title="Não foi possível carregar os investidores." action={<Button onClick={load}>Tentar de novo</Button>}>
            A conexão pode ter caído.
          </Notice>
        )}

        {!loading && !failed && (
          <>
            <form className="filters filters--2" role="search" aria-label="Filtrar investidores" onSubmit={(e) => e.preventDefault()}>
              <FormField label="Buscar pelo nome">{(a) => <input {...a} type="search" value={busca} onChange={(e) => setBusca(e.target.value)} />}</FormField>
              <FormField label="Tipo">
                {(a) => (
                  <select {...a} value={tipo} onChange={(e) => setTipo(e.target.value)}>
                    <option value="todos">Todos</option>
                    {tipos.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                )}
              </FormField>
            </form>

            {lista.length === 0 ? (
              <EmptyState
                title="Nenhum investidor com esses filtros"
                description="Nenhum item da lista bate com a busca. Limpe os filtros para ver todos."
                action={<Button onClick={() => { setBusca(''); setTipo('todos'); }}>Limpar filtros</Button>}
              />
            ) : (
              <>
                <p className="muted" role="status"><CheckCircle2 size={14} aria-hidden="true" /> <span className="num">{lista.length}</span> {lista.length === 1 ? 'investidor' : 'investidores'}</p>
                <ul className="stack stack--sm list-plain">
                  {lista.map((inv) => <InvestorCard key={inv.nome} inv={inv} />)}
                </ul>
              </>
            )}
          </>
        )}
      </div>
    </PageLayout>
  );
}
