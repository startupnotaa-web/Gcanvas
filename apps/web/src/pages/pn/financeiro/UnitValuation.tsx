import { useId } from 'react';
import type { ModeloFinanceiro, ResultadoFinanceiro } from '@gcanvas/shared';
import { CampoNum, fmtBrl, fmtNum, fmtPct } from './campos';

interface Props {
  modelo: ModeloFinanceiro;
  resultado: ResultadoFinanceiro;
  mudar: (parcial: Partial<ModeloFinanceiro>) => void;
}

export function UnitEconomicsView({ modelo, resultado, mudar }: Props) {
  const id = useId();
  const u = resultado.unit;
  const unit = modelo.unit;
  const semRecorrente = !modelo.produtos.some((p) => p.recorrente) && !unit.ticketMensal;
  return (
    <section className="module__section" aria-labelledby={id}>
      <h2 id={id}>Indicadores de unidade (unit economics)</h2>
      <p className="muted">Quanto custa conquistar um cliente e quanto ele deixa de resultado ao longo do tempo. São os primeiros números que investidores pedem a uma startup de assinatura.</p>
      <CampoNum label="Custo para conquistar um cliente (CAC)" hint="Tudo o que você gasta em marketing e vendas dividido pelos clientes novos do período." prefix="R$" value={unit.cac} onChange={(cac) => mudar({ unit: { ...unit, cac } })} />
      <CampoNum label="Clientes que cancelam por mês (churn)" suffix="%" value={unit.churnMensal} onChange={(churnMensal) => mudar({ unit: { ...unit, churnMensal } })} />
      <CampoNum label="Receita perdida por mês com clientes que reduzem o plano (contração)" hint="Downgrades e descontos de quem continua cliente." suffix="%" value={unit.contracaoMensal} onChange={(contracaoMensal) => mudar({ unit: { ...unit, contracaoMensal } })} />
      <CampoNum label="Receita ganha por mês com clientes que ampliam o plano (expansão)" hint="Upgrades, mais usuários ou produtos vendidos para quem já é cliente." suffix="%" value={unit.expansaoMensal} onChange={(expansaoMensal) => mudar({ unit: { ...unit, expansaoMensal } })} />
      <CampoNum
        label="Receita média por cliente por mês (ticket)"
        hint="Deixe 0 para usar a média dos produtos marcados como assinatura."
        prefix="R$"
        value={unit.ticketMensal}
        onChange={(ticketMensal) => mudar({ unit: { ...unit, ticketMensal } })}
      />
      {semRecorrente ? (
        <p className="muted">Marque um produto como assinatura ou informe o ticket mensal para calcular os indicadores.</p>
      ) : (
        <div className="kpis fin-kpis">
          <div className="kpi"><span className="kpi__label">Ticket mensal</span><span className="kpi__value">{fmtBrl(u.ticketMensal)}</span></div>
          <div className="kpi"><span className="kpi__label">Margem por cliente</span><span className="kpi__value">{fmtPct(u.margemPct)}</span></div>
          <div className="kpi"><span className="kpi__label">Tempo médio como cliente</span><span className="kpi__value">{u.vidaMediaMeses === null ? '—' : `${fmtNum(u.vidaMediaMeses)} meses`}</span></div>
          <div className="kpi"><span className="kpi__label">Valor do cliente no tempo (LTV)</span><span className="kpi__value">{fmtBrl(u.ltv)}</span></div>
          <div className="kpi"><span className="kpi__label">LTV ÷ CAC</span><span className="kpi__value">{u.ltvSobreCac === null ? '—' : `${fmtNum(u.ltvSobreCac, 1)}×`}</span></div>
          <div className="kpi"><span className="kpi__label">Meses para recuperar o CAC</span><span className="kpi__value">{u.paybackCacMeses === null ? '—' : fmtNum(u.paybackCacMeses)}</span></div>
          <div className="kpi"><span className="kpi__label">Churn de receita por mês (cancelamento + contração)</span><span className="kpi__value">{fmtPct(u.churnReceitaMensal)}</span></div>
          <div className="kpi"><span className="kpi__label">Retenção líquida de receita em 12 meses (NRR)</span><span className="kpi__value">{fmtPct(u.nrr)}</span></div>
          <div className="kpi"><span className="kpi__label">Retenção bruta de receita em 12 meses (GRR)</span><span className="kpi__value">{fmtPct(u.grr)}</span></div>
        </div>
      )}
      <p className="muted">Referência de mercado, não regra: investidores costumam procurar LTV pelo menos 3 vezes maior que o CAC, recuperação do CAC em até 12 meses e NRR de 100% ou mais (a receita da base de clientes cresce mesmo sem clientes novos).</p>
    </section>
  );
}

export function ValuationView({ modelo, resultado, mudar }: Props) {
  const id = useId();
  const idR = useId();
  const v = resultado.valuation;
  const val = modelo.valuation;
  const b = val.berkus;
  const r = resultado.rodada;
  const ret = resultado.retorno;
  const ct = resultado.capTable;
  const idRet = useId();
  const idCap = useId();
  const setB = (k: keyof typeof b) => (x: number) => mudar({ valuation: { ...val, berkus: { ...b, [k]: x } } });
  return (
    <>
      <section className="module__section" aria-labelledby={id}>
        <h2 id={id}>Valuation</h2>
        <p className="muted">
          Quanto a empresa pode valer hoje. Não existe um número certo para uma startup: cada método parte de premissas diferentes,
          então o resultado é uma faixa. Use-a para negociar, não como preço.
        </p>

        <h3 className="fin-h3">Fluxo de caixa descontado</h3>
        <p className="muted">Traz para hoje o caixa livre dos 5 anos projetados, mais um valor de continuidade. Startups usam taxas de desconto altas porque o risco é alto.</p>
        <CampoNum label="Taxa de desconto ao ano" suffix="%" value={val.taxaDesconto} onChange={(taxaDesconto) => mudar({ valuation: { ...val, taxaDesconto } })} />
        <CampoNum label="Crescimento ao ano depois do 5º ano" suffix="%" value={val.crescimentoPerpetuo} onChange={(crescimentoPerpetuo) => mudar({ valuation: { ...val, crescimentoPerpetuo } })} />
        <p><strong>Resultado:</strong> {v.dcf !== null ? fmtBrl(v.dcf) : `não se aplica. ${v.dcfMotivo ?? ''}`}</p>

        <h3 className="fin-h3">Múltiplo de receita</h3>
        <p className="muted">Multiplica a receita de um ano por um fator usado em negócios parecidos. Pesquise múltiplos do seu setor antes de escolher.</p>
        <CampoNum label="Ano da receita usada" inteiro value={val.anoMultiplo} onChange={(anoMultiplo) => mudar({ valuation: { ...val, anoMultiplo: Math.min(5, Math.max(1, anoMultiplo)) } })} />
        <CampoNum label="Múltiplo mínimo" suffix="×" value={val.multiploMin} onChange={(multiploMin) => mudar({ valuation: { ...val, multiploMin } })} />
        <CampoNum label="Múltiplo máximo" suffix="×" value={val.multiploMax} onChange={(multiploMax) => mudar({ valuation: { ...val, multiploMax } })} />
        <p><strong>Resultado:</strong> {v.multiploMin !== null ? `${fmtBrl(v.multiploMin)} a ${fmtBrl(v.multiploMax)}` : 'sem receita no ano escolhido.'}</p>

        <h3 className="fin-h3">Método Berkus (para quem ainda não fatura)</h3>
        <p className="muted">Atribui valor ao que já foi construído em cinco frentes. Defina com seu mentor um teto por frente e dê a cada uma o valor que o estágio atual justifica.</p>
        <CampoNum label="Ideia (valor da proposta)" prefix="R$" value={b.ideia} onChange={setB('ideia')} />
        <CampoNum label="Protótipo (redução do risco técnico)" prefix="R$" value={b.prototipo} onChange={setB('prototipo')} />
        <CampoNum label="Equipe (capacidade de execução)" prefix="R$" value={b.equipe} onChange={setB('equipe')} />
        <CampoNum label="Parcerias estratégicas" prefix="R$" value={b.parcerias} onChange={setB('parcerias')} />
        <CampoNum label="Primeiras vendas" prefix="R$" value={b.vendas} onChange={setB('vendas')} />
        <p><strong>Resultado:</strong> {v.berkus > 0 ? fmtBrl(v.berkus) : '—'}</p>

        <div className="kpis fin-kpis">
          <div className="kpi">
            <span className="kpi__label">Faixa de valuation (menor e maior valor entre os métodos)</span>
            <span className="kpi__value">{v.faixaMin === null ? '—' : v.faixaMin === v.faixaMax ? fmtBrl(v.faixaMin) : `${fmtBrl(v.faixaMin)} a ${fmtBrl(v.faixaMax)}`}</span>
          </div>
        </div>
      </section>

      <section className="module__section" aria-labelledby={idRet}>
        <h2 id={idRet}>Retorno do investimento</h2>
        <p className="muted">Calculado sobre o fluxo de caixa livre mensal dos 5 anos do cenário base, sem valor de continuidade. A taxa de desconto é a mesma do fluxo de caixa descontado.</p>
        <div className="kpis fin-kpis">
          <div className="kpi"><span className="kpi__label">Valor presente líquido (VPL)</span><span className={`kpi__value ${ret.vpl !== null && ret.vpl < 0 ? 'kpi__value--neg' : ''}`}>{fmtBrl(ret.vpl)}</span></div>
          <div className="kpi"><span className="kpi__label">Taxa interna de retorno (TIR, ao ano)</span><span className="kpi__value">{fmtPct(ret.tir)}</span></div>
          <div className="kpi"><span className="kpi__label">ROI (lucro de 5 anos ÷ capital investido)</span><span className="kpi__value">{fmtPct(ret.roi)}</span></div>
        </div>
        <p className="muted">
          {ret.vpl === null
            ? 'Informe a taxa de desconto para calcular o VPL.'
            : ret.vpl >= 0
              ? 'VPL positivo: nos 5 anos, o negócio rende mais do que a taxa de desconto exige.'
              : 'VPL negativo: nos 5 anos, o caixa gerado não paga a taxa de desconto. O valor depois do 5º ano, que entra no DCF, fica de fora aqui.'}
          {ret.tir !== null && ` A TIR de ${fmtPct(ret.tir)} ${ret.tir >= val.taxaDesconto / 100 ? 'supera a' : 'fica abaixo da'} taxa de desconto de ${fmtNum(val.taxaDesconto)}%.`}
          {ret.tir === null && ' A TIR só existe quando o fluxo tem meses de saída e meses de entrada de caixa.'}
          {ret.capitalInvestido > 0 && ` Capital investido considerado: ${fmtBrl(ret.capitalInvestido)}.`}
        </p>
      </section>

      <section className="module__section" aria-labelledby={idCap}>
        <h2 id={idCap}>Cap table (quem é dono de quanto)</h2>
        <p className="muted">Montado com os aportes de investidores cadastrados nas premissas, em ordem de mês. Cada rodada dilui todos os que já eram sócios.</p>
        {ct.rodadas.length === 0 ? (
          <p className="muted">Cadastre um aporte de investidor com o valuation pré-money nas premissas (nível Investidor) para ver a diluição.</p>
        ) : (
          <>
            <div className="fin-table-wrap">
              <table className="fin-table">
                <caption className="sr-only">Rodadas de investimento</caption>
                <thead><tr><th scope="col">Rodada</th><th scope="col">Mês</th><th scope="col">Valor</th><th scope="col">Pré-money</th><th scope="col">Pós-money</th><th scope="col">Participação na rodada</th></tr></thead>
                <tbody>
                  {ct.rodadas.map((x) => (
                    <tr key={`${x.descricao}-${x.mes}`}>
                      <th scope="row">{x.descricao}</th><td className="num">{x.mes}</td><td className="num">{fmtBrl(x.valor)}</td>
                      <td className="num">{fmtBrl(x.preMoney)}</td><td className="num">{fmtBrl(x.posMoney)}</td><td className="num">{fmtPct(x.participacao)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="fin-table-wrap">
              <table className="fin-table">
                <caption className="sr-only">Participação final depois de todas as rodadas</caption>
                <thead><tr><th scope="col">Quem</th><th scope="col">Participação final</th></tr></thead>
                <tbody>
                  {ct.participacoes.map((p) => <tr key={p.nome}><th scope="row">{p.nome}</th><td className="num">{fmtPct(p.participacao)}</td></tr>)}
                </tbody>
              </table>
            </div>
            <p className="muted">Diluição acumulada dos fundadores: {fmtPct(1 - ct.participacaoSocios)}. Não considera pool de opções nem conversão de notas conversíveis.</p>
          </>
        )}
        {ct.semValuation.length > 0 && <p className="muted">Fora do cap table por não ter pré-money: {ct.semValuation.join(', ')}.</p>}
      </section>

      <section className="module__section" aria-labelledby={idR}>
        <h2 id={idR}>Simular uma rodada</h2>
        <p className="muted">Quanto do negócio os sócios cedem ao receber um investimento. Pós-money = valuation antes do aporte (pré-money) + valor captado.</p>
        <CampoNum label="Valor que você quer captar" prefix="R$" value={modelo.rodada.valorCaptado} onChange={(valorCaptado) => mudar({ rodada: { ...modelo.rodada, valorCaptado } })} />
        <CampoNum label="Valuation antes do aporte (pré-money)" prefix="R$" value={modelo.rodada.valuationPreMoney} onChange={(valuationPreMoney) => mudar({ rodada: { ...modelo.rodada, valuationPreMoney } })} />
        <div className="kpis fin-kpis">
          <div className="kpi"><span className="kpi__label">Valuation pós-money</span><span className="kpi__value">{fmtBrl(r.posMoney)}</span></div>
          <div className="kpi"><span className="kpi__label">Participação do investidor</span><span className="kpi__value">{fmtPct(r.participacaoInvestidor)}</span></div>
          <div className="kpi"><span className="kpi__label">Participação dos sócios depois</span><span className="kpi__value">{fmtPct(r.participacaoSocios)}</span></div>
        </div>
        {resultado.cenarios.base.saude.necessidadeCapital > 0 && (
          <p className="muted">
            Pela projeção, o negócio precisa de {fmtBrl(resultado.cenarios.base.saude.necessidadeCapital)} no pior momento (mês {resultado.cenarios.base.saude.mesPiorCaixa}).
            Somado ao capital inicial, isso ajuda a calibrar quanto captar.
          </p>
        )}
      </section>
    </>
  );
}
