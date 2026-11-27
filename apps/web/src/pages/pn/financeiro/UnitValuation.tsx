import { useId } from 'react';
import { recorrencia, usoDosRecursos, type ModeloFinanceiro, type ResultadoFinanceiro } from '@gcanvas/shared';
import { CampoNum, fmtBrl, fmtNum, fmtPct } from './campos';
import { Button } from '../../../components/Button';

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
  // A projeção não separa receita recorrente de não recorrente: MRR só é mostrado quando todos os produtos são assinatura.
  const todosRecorrentes = modelo.produtos.length > 0 && modelo.produtos.every((p) => p.recorrente);
  const mes12 = resultado.cenarios.base.meses[11];
  const rec = todosRecorrentes && mes12 ? recorrencia([mes12.receitaBruta]) : null;
  const retencao = unit.churnMensal > 0 && unit.churnMensal <= 100 ? 100 - unit.churnMensal : null;
  return (
    <section className="module__section" aria-labelledby={id}>
      <h2 id={id}>Indicadores de unidade (unit economics)</h2>
      <p className="muted">Quanto custa conquistar um cliente e quanto ele deixa de resultado ao longo do tempo. São os primeiros números que investidores pedem a uma startup de assinatura.</p>
      <CampoNum label="Custo para conquistar um cliente (CAC)" hint="Tudo o que você gasta em marketing e vendas dividido pelos clientes novos do período." prefix="R$" value={unit.cac} onChange={(cac) => mudar({ unit: { ...unit, cac } })} />
      <CampoNum label="Clientes que cancelam por mês (churn)" suffix="%" value={unit.churnMensal} onChange={(churnMensal) => mudar({ unit: { ...unit, churnMensal } })} />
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
          <div className="kpi"><span className="kpi__label">Retenção mensal de clientes</span><span className="kpi__value">{retencao === null ? '—' : fmtPct(retencao)}</span></div>
          {rec && (
            <>
              <div className="kpi"><span className="kpi__label">MRR no mês 12</span><span className="kpi__value">{fmtBrl(rec.mrr)}</span></div>
              <div className="kpi"><span className="kpi__label">ARR no mês 12</span><span className="kpi__value">{fmtBrl(rec.arr)}</span></div>
            </>
          )}
        </div>
      )}
      {!todosRecorrentes && !semRecorrente && (
        <p className="muted">MRR e ARR só aparecem quando todos os produtos são assinatura, porque a projeção não separa receita recorrente da pontual.</p>
      )}
      <p className="muted">Referências de mercado, não regras, e variam por fonte e por modelo de negócio: LTV de 3 vezes o CAC é a referência mais citada; o payback do CAC mais citado é de até 12 meses, e a mediana de SaaS medida em 2024 passou de 14 para 18 meses.</p>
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

      <section className="module__section" aria-labelledby={idR}>
        <h2 id={idR}>Rodada de investimento</h2>
        <p className="muted">Quanto do negócio os sócios cedem ao receber um investimento. Pós-money = valuation antes do aporte (pré-money) + valor captado.</p>
        <CampoNum label="Valor que você quer captar" prefix="R$" value={modelo.rodada.valorCaptado} onChange={(valorCaptado) => mudar({ rodada: { ...modelo.rodada, valorCaptado } })} />
        <CampoNum label="Valuation antes do aporte (pré-money)" prefix="R$" value={modelo.rodada.valuationPreMoney} onChange={(valuationPreMoney) => mudar({ rodada: { ...modelo.rodada, valuationPreMoney } })} />
        <div className="kpis fin-kpis">
          <div className="kpi"><span className="kpi__label">Valuation pós-money</span><span className="kpi__value">{fmtBrl(r.posMoney)}</span></div>
          <div className="kpi"><span className="kpi__label">Participação do investidor</span><span className="kpi__value">{fmtPct(r.participacaoInvestidor)}</span></div>
          <div className="kpi"><span className="kpi__label">Participação dos sócios depois</span><span className="kpi__value">{fmtPct(r.participacaoSocios)}</span></div>
        </div>
        <UsoRecursosEditor modelo={modelo} mudar={mudar} />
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

/** Uso dos recursos: divide o valor captado por destino. Só mostra se fecha; não avalia a qualidade do plano. */
function UsoRecursosEditor({ modelo, mudar }: { modelo: ModeloFinanceiro; mudar: (p: Partial<ModeloFinanceiro>) => void }) {
  const itens = modelo.usoRecursos ?? [];
  const r = usoDosRecursos(modelo.rodada.valorCaptado, itens);
  const set = (novos: { nome: string; valor: number }[]) => mudar({ usoRecursos: novos });

  return (
    <div className="uso-recursos">
      <h3>Uso dos recursos</h3>
      <p className="muted">Para onde vai cada real captado. A soma precisa fechar com o valor que você quer captar.</p>
      {itens.map((item, i) => (
        <div key={i} className="uso-recursos__linha">
          <input
            aria-label={`Destino ${i + 1}`}
            type="text"
            placeholder="Ex.: equipe, marketing, produto"
            value={item.nome}
            onChange={(e) => set(itens.map((x, j) => (j === i ? { ...x, nome: e.target.value } : x)))}
          />
          <CampoNum label="Valor" prefix="R$" value={item.valor} onChange={(valor) => set(itens.map((x, j) => (j === i ? { ...x, valor } : x)))} />
          <Button variant="ghost" size="sm" onClick={() => set(itens.filter((_, j) => j !== i))}>
            Remover
          </Button>
        </div>
      ))}
      <Button size="sm" onClick={() => set([...itens, { nome: '', valor: 0 }])}>
        Adicionar destino
      </Button>
      <p className={r.fecha ? 'muted' : 'uso-recursos__alerta'} role="status">
        {r.totalCaptado === 0
          ? 'Informe o valor que você quer captar para conferir a divisão.'
          : r.fecha
            ? `Os destinos somam ${fmtBrl(r.alocado)}, igual ao valor captado.`
            : r.diferenca > 0
              ? `Faltam ${fmtBrl(r.diferenca)} para alocar.`
              : `Os destinos somam ${fmtBrl(-r.diferenca)} a mais que o valor captado.`}
      </p>
    </div>
  );
}
