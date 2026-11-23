import { useId } from 'react';
import type { Ano, Mes, Referencia, ResultadoCenario } from '@gcanvas/shared';
import { fmtBrl, fmtNum, fmtPct } from './campos';

interface Linha<T> {
  rotulo: string;
  valor: (x: T) => number | null;
  forte?: boolean;
  /** Valor que reduz o resultado: mostrado entre parênteses, como em demonstrativo. */
  saida?: boolean;
  formato?: 'brl' | 'pct' | 'x';
}

function celula(v: number | null, formato: Linha<unknown>['formato'] = 'brl', saida?: boolean) {
  if (v === null) return '—';
  if (formato === 'pct') return fmtPct(v);
  if (formato === 'x') return `${fmtNum(v, 2)}×`;
  if (saida && v > 0.5) return `(${fmtBrl(v)})`;
  return fmtBrl(v);
}

function Tabela<T>({ titulo, colunas, itens, linhas, legenda }: { titulo: string; colunas: string[]; itens: T[]; linhas: Linha<T>[]; legenda?: string }) {
  return (
    <div className="fin-table-wrap">
      <table className="fin-table fin-table--report">
        <caption className="sr-only">{titulo}</caption>
        <thead>
          <tr>
            <th scope="col">{legenda ?? ''}</th>
            {colunas.map((c) => <th key={c} scope="col">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {linhas.map((l) => (
            <tr key={l.rotulo} className={l.forte ? 'fin-row--strong' : undefined}>
              <th scope="row">{l.rotulo}</th>
              {itens.map((x, i) => {
                const v = l.valor(x);
                return <td key={i} className={`num ${v !== null && v < 0 && l.formato !== 'pct' ? 'fin-neg' : ''}`}>{celula(v, l.formato, l.saida)}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const ANOS = ['Ano 1', 'Ano 2', 'Ano 3', 'Ano 4', 'Ano 5'];
const MESES12 = Array.from({ length: 12 }, (_, i) => `Mês ${i + 1}`);

const linhasDre: Linha<Ano | Mes>[] = [
  { rotulo: 'Receita bruta', valor: (x) => x.receitaBruta, forte: true },
  { rotulo: 'Impostos sobre a receita', valor: (x) => x.impostos, saida: true },
  { rotulo: 'Receita líquida', valor: (x) => x.receitaLiquida, forte: true },
  { rotulo: 'Custo do que foi vendido', valor: (x) => x.custoVariavel, saida: true },
  { rotulo: 'Despesas variáveis', valor: (x) => x.despesasVariaveis, saida: true },
  { rotulo: 'Margem de contribuição', valor: (x) => x.margemContribuicao, forte: true },
  { rotulo: 'Equipe', valor: (x) => x.pessoal, saida: true },
  { rotulo: 'Custos fixos', valor: (x) => x.custosFixos, saida: true },
  { rotulo: 'EBITDA', valor: (x) => x.ebitda, forte: true },
  { rotulo: 'Depreciação', valor: (x) => x.depreciacao, saida: true },
  { rotulo: 'Juros', valor: (x) => x.juros, saida: true },
  { rotulo: 'Lucro líquido', valor: (x) => x.lucroLiquido, forte: true },
];

const linhasCaixa: Linha<Ano | Mes>[] = [
  { rotulo: 'Fluxo das operações', valor: (x) => x.fluxoOperacional, forte: true },
  { rotulo: 'Investimentos', valor: (x) => x.investimentos, saida: true },
  { rotulo: 'Aportes de investidores', valor: (x) => x.aportes },
  { rotulo: 'Empréstimos recebidos', valor: (x) => x.emprestimos },
  { rotulo: 'Amortização de empréstimos', valor: (x) => x.amortizacoes, saida: true },
  { rotulo: 'Variação do caixa', valor: (x) => x.fluxoTotal, forte: true },
  { rotulo: 'Caixa no fim do período', valor: (x) => x.caixa, forte: true },
];

export function Dre({ r }: { r: ResultadoCenario }) {
  const id = useId();
  return (
    <section className="module__section" aria-labelledby={id}>
      <h2 id={id}>Demonstração do resultado (DRE) projetada</h2>
      <p className="muted">Mostra se o negócio dá lucro: o que entra de receita menos tudo o que sai para gerá-la. Valores entre parênteses reduzem o resultado.</p>
      <Tabela titulo="DRE anual" colunas={ANOS} itens={r.anos} linhas={linhasDre} />
      <details className="data-table">
        <summary>Ver mês a mês do ano 1</summary>
        <Tabela titulo="DRE mensal do ano 1" colunas={MESES12} itens={r.meses.slice(0, 12)} linhas={linhasDre} />
      </details>
    </section>
  );
}

export function FluxoCaixa({ r }: { r: ResultadoCenario }) {
  const id = useId();
  return (
    <section className="module__section" aria-labelledby={id}>
      <h2 id={id}>Fluxo de caixa projetado</h2>
      <p className="muted">Mostra quando o dinheiro de fato entra e sai. Lucro e caixa são diferentes: prazos de recebimento e investimentos mudam o caixa sem mudar o lucro.</p>
      <Tabela titulo="Fluxo de caixa anual" colunas={ANOS} itens={r.anos} linhas={linhasCaixa} />
      <details className="data-table">
        <summary>Ver mês a mês do ano 1</summary>
        <Tabela titulo="Fluxo de caixa mensal do ano 1" colunas={MESES12} itens={r.meses.slice(0, 12)} linhas={linhasCaixa} />
      </details>
    </section>
  );
}

export function Balanco({ r }: { r: ResultadoCenario }) {
  const id = useId();
  const linhas: Linha<Ano>[] = [
    { rotulo: 'Caixa', valor: (a) => a.caixa },
    { rotulo: 'Contas a receber', valor: (a) => a.contasReceber },
    { rotulo: 'Imobilizado (líquido de depreciação)', valor: (a) => a.imobilizado },
    { rotulo: 'Ativo total', valor: (a) => a.ativoTotal, forte: true },
    { rotulo: 'Fornecedores a pagar', valor: (a) => a.contasPagar },
    { rotulo: 'Empréstimos', valor: (a) => a.dividas },
    { rotulo: 'Passivo total', valor: (a) => a.passivoTotal, forte: true },
    { rotulo: 'Capital social', valor: (a) => a.capitalSocial },
    { rotulo: 'Lucros ou prejuízos acumulados', valor: (a) => a.lucrosAcumulados },
    { rotulo: 'Patrimônio líquido', valor: (a) => a.patrimonioLiquido, forte: true },
    { rotulo: 'Passivo + patrimônio líquido', valor: (a) => a.passivoTotal + a.patrimonioLiquido, forte: true },
  ];
  return (
    <section className="module__section" aria-labelledby={id}>
      <h2 id={id}>Balanço patrimonial projetado (fim de cada ano)</h2>
      <p className="muted">O que a empresa tem (ativo), o que deve (passivo) e o que pertence aos sócios (patrimônio líquido). O ativo total sempre é igual ao passivo mais o patrimônio líquido.</p>
      <Tabela titulo="Balanço patrimonial" colunas={ANOS} itens={r.anos} linhas={linhas} />
      {r.anos.some((a) => a.patrimonioLiquido < 0) && (
        <p className="muted">Patrimônio líquido negativo: os prejuízos acumulados superaram o capital dos sócios. Investidores e bancos olham isso com atenção.</p>
      )}
    </section>
  );
}

const STATUS_REF: Record<Referencia['status'], string> = {
  ok: '✓ dentro da referência',
  atencao: '▲ fora da referência',
  sem_dado: 'sem dado',
  informativo: 'compare com o seu setor',
};
const PUBLICO: Record<Referencia['publico'], string> = { investidores: 'Investidores e fundos', bancos: 'Bancos e crédito', gestao: 'Gestão' };

export function Referencias({ itens }: { itens: Referencia[] }) {
  const id = useId();
  return (
    <section className="module__section" aria-labelledby={id}>
      <h2 id={id}>Comparação com referências de mercado</h2>
      <p className="muted">Faixas que investidores e bancos costumam usar como ponto de partida, aplicadas ao cenário base. São heurísticas, não regras: mudam com o setor e o estágio da startup.</p>
      <div className="fin-table-wrap">
        <table className="fin-table">
          <caption className="sr-only">Indicadores comparados com referências usuais de mercado</caption>
          <thead><tr><th scope="col">Indicador</th><th scope="col">Seu valor</th><th scope="col">Referência usual</th><th scope="col">Situação</th><th scope="col">Quem olha</th></tr></thead>
          <tbody>
            {itens.map((x) => (
              <tr key={x.id}>
                <th scope="row">{x.indicador}</th>
                <td className="num">{x.valor}</td>
                <td>{x.referencia}</td>
                <td><span className={`badge ${x.status === 'ok' ? 'badge--ok' : x.status === 'atencao' ? 'badge--warn' : 'badge--info'}`}>{STATUS_REF[x.status]}</span></td>
                <td>{PUBLICO[x.publico]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function Indicadores({ r, referencias }: { r: ResultadoCenario; referencias?: Referencia[] }) {
  const id = useId();
  const cresc: Linha<Ano>[] = [
    { rotulo: 'Crescimento da receita sobre o ano anterior', valor: (a) => a.indicadores.crescimentoReceita, formato: 'pct' },
    { rotulo: 'Crescimento médio mês a mês', valor: (a) => a.indicadores.crescimentoMensalMedio, formato: 'pct' },
    { rotulo: 'MRR no fim do ano (receita recorrente mensal)', valor: (a) => a.indicadores.mrr },
    { rotulo: 'ARR no fim do ano (MRR × 12)', valor: (a) => a.indicadores.arr, forte: true },
  ];
  const efic: Linha<Ano>[] = [
    { rotulo: 'Burn multiple (queima ÷ ARR novo)', valor: (a) => a.indicadores.burnMultiple, formato: 'x' },
    { rotulo: 'Regra dos 40 (crescimento + margem EBITDA)', valor: (a) => a.indicadores.regra40, formato: 'pct' },
  ];
  const rent: Linha<Ano>[] = [
    { rotulo: 'Margem bruta', valor: (a) => a.indicadores.margemBruta, formato: 'pct' },
    { rotulo: 'Margem de contribuição', valor: (a) => a.indicadores.margemContribuicao, formato: 'pct' },
    { rotulo: 'Margem EBITDA', valor: (a) => a.indicadores.margemEbitda, formato: 'pct' },
    { rotulo: 'Margem líquida', valor: (a) => a.indicadores.margemLiquida, formato: 'pct' },
    { rotulo: 'Retorno sobre o patrimônio (ROE)', valor: (a) => a.indicadores.roe, formato: 'pct' },
    { rotulo: 'Retorno sobre o ativo (ROA)', valor: (a) => a.indicadores.roa, formato: 'pct' },
  ];
  const liq: Linha<Ano>[] = [
    { rotulo: 'Liquidez corrente', valor: (a) => a.indicadores.liquidezCorrente, formato: 'x' },
    { rotulo: 'Liquidez seca', valor: (a) => a.indicadores.liquidezSeca, formato: 'x' },
    { rotulo: 'Liquidez imediata (só caixa)', valor: (a) => a.indicadores.liquidezImediata, formato: 'x' },
    { rotulo: 'Capital de giro líquido', valor: (a) => a.indicadores.capitalGiro },
  ];
  const divida: Linha<Ano>[] = [
    { rotulo: 'Endividamento geral (passivo ÷ ativo)', valor: (a) => a.indicadores.endividamentoGeral, formato: 'pct' },
    { rotulo: 'Dívida ÷ patrimônio líquido', valor: (a) => a.indicadores.dividaSobrePL, formato: 'x' },
    { rotulo: 'Cobertura de juros (EBITDA ÷ juros)', valor: (a) => a.indicadores.coberturaJuros, formato: 'x' },
    { rotulo: 'Dívida líquida ÷ EBITDA', valor: (a) => a.indicadores.dividaLiquidaSobreEbitda, formato: 'x' },
  ];
  return (
    <>
    <section className="module__section" aria-labelledby={id}>
      <h2 id={id}>Indicadores</h2>
      <h3 className="fin-h3">Crescimento e receita recorrente</h3>
      <Tabela titulo="Indicadores de crescimento" colunas={ANOS} itens={r.anos} linhas={cresc} />
      <h3 className="fin-h3">Eficiência do crescimento</h3>
      <Tabela titulo="Indicadores de eficiência" colunas={ANOS} itens={r.anos} linhas={efic} />
      <h3 className="fin-h3">Rentabilidade</h3>
      <Tabela titulo="Indicadores de rentabilidade" colunas={ANOS} itens={r.anos} linhas={rent} />
      <h3 className="fin-h3">Liquidez</h3>
      <Tabela titulo="Indicadores de liquidez" colunas={ANOS} itens={r.anos} linhas={liq} />
      <h3 className="fin-h3">Endividamento</h3>
      <Tabela titulo="Indicadores de endividamento" colunas={ANOS} itens={r.anos} linhas={divida} />
      <ul className="fin-glossario">
        <li><strong>Liquidez corrente:</strong> quanto de caixa e contas a receber existe para cada real que vence nos próximos 12 meses. Acima de 1× indica folga; "—" significa que não há dívidas de curto prazo.</li>
        <li><strong>ROE:</strong> lucro do ano dividido pelo patrimônio dos sócios. Só é calculado com patrimônio positivo.</li>
        <li><strong>Margem EBITDA:</strong> quanto sobra da operação, antes de depreciação e juros, a cada real de receita líquida.</li>
        <li><strong>MRR e ARR:</strong> receita só dos produtos marcados como assinatura, no último mês do ano, e a mesma receita anualizada.</li>
        <li><strong>Burn multiple:</strong> quanto dinheiro foi queimado para cada real de ARR novo no ano. Quanto menor, mais eficiente. "—" quando não há queima ou o ARR não cresce.</li>
        <li><strong>Regra dos 40:</strong> crescimento da receita somado à margem EBITDA. Mede o equilíbrio entre crescer e dar resultado.</li>
        <li><strong>Liquidez seca:</strong> igual à corrente neste modelo, que não tem estoque. <strong>Imediata:</strong> só o caixa.</li>
        <li><strong>Cobertura de juros e dívida líquida ÷ EBITDA:</strong> o que bancos olham para saber se a empresa paga o que deve. "—" sem juros, com EBITDA negativo ou quando o caixa supera a dívida.</li>
      </ul>
    </section>
    {referencias && referencias.length > 0 && <Referencias itens={referencias} />}
    </>
  );
}
