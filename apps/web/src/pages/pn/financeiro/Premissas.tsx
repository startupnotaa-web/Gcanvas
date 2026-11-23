import { useId } from 'react';
import type { Captacao, CustoFixo, Investimento, ModeloFinanceiro, Pessoa, Produto, Regime } from '@gcanvas/shared';
import { CampoNum, Linha, Num, TabelaEditavel, Txt, novoId } from './campos';

interface Props {
  modelo: ModeloFinanceiro;
  mudar: (parcial: Partial<ModeloFinanceiro>) => void;
}

const REGIMES: { id: Regime; nome: string; dica: string }[] = [
  { id: 'MEI', nome: 'MEI', dica: 'Imposto fixo mensal (DAS). Coloque 0% sobre a receita e o valor do DAS no campo fixo.' },
  { id: 'SIMPLES', nome: 'Simples Nacional', dica: 'Use a alíquota efetiva do seu anexo e faixa de faturamento. Confirme com um contador.' },
  { id: 'PRESUMIDO', nome: 'Lucro Presumido', dica: 'Some os tributos sobre o faturamento (PIS, Cofins, ISS ou ICMS, IRPJ e CSLL presumidos).' },
  { id: 'OUTRO', nome: 'Outro', dica: 'Informe o percentual total de tributos sobre a receita.' },
];

export function Premissas({ modelo, mudar }: Props) {
  const avancado = modelo.nivel !== 'ESSENCIAL';
  const regimeId = useId();
  const regime = REGIMES.find((r) => r.id === modelo.regime) ?? REGIMES[1];

  return (
    <>
      <section className="module__section" aria-labelledby={`${regimeId}-h`}>
        <h2 id={`${regimeId}-h`}>Começo e impostos</h2>
        <CampoNum
          label="Quanto dinheiro os sócios colocam no início?"
          hint="Capital próprio disponível no mês 1. Empréstimos e investidores entram em Captações."
          prefix="R$"
          value={modelo.capitalInicial}
          onChange={(v) => mudar({ capitalInicial: v })}
        />
        <Linha label="Regime de impostos" hint={regime.dica}>
          {(id) => (
            <select id={id} className="fin-select" value={modelo.regime} onChange={(e) => mudar({ regime: e.target.value as Regime })}>
              {REGIMES.map((r) => <option key={r.id} value={r.id}>{r.nome}</option>)}
            </select>
          )}
        </Linha>
        <CampoNum label="Impostos sobre a receita" suffix="%" value={modelo.impostoSobreReceita} onChange={(v) => mudar({ impostoSobreReceita: v })} />
        <CampoNum label="Imposto fixo por mês" hint="Ex.: DAS do MEI." prefix="R$" value={modelo.impostoFixoMensal} onChange={(v) => mudar({ impostoFixoMensal: v })} />
        <CampoNum
          label="Despesas que variam com a venda"
          hint="Comissões, taxas de cartão e de marketplace, em % da receita."
          suffix="%"
          value={modelo.despesasVariaveis}
          onChange={(v) => mudar({ despesasVariaveis: v })}
        />
        {avancado && (
          <>
            <CampoNum label="Prazo médio para receber dos clientes" suffix="dias" inteiro value={modelo.prazoRecebimentoDias} onChange={(v) => mudar({ prazoRecebimentoDias: v })} />
            <CampoNum label="Prazo médio para pagar fornecedores" suffix="dias" inteiro value={modelo.prazoPagamentoDias} onChange={(v) => mudar({ prazoPagamentoDias: v })} />
          </>
        )}
      </section>

      <TabelaEditavel<Produto>
        titulo="O que você vende"
        descricao="Cada produto ou serviço com preço, custo para entregar uma unidade e quantas unidades você vende no primeiro mês. Se for assinatura, a quantidade é o número de clientes ativos."
        itens={modelo.produtos}
        onChange={(produtos) => mudar({ produtos })}
        rotuloNovo="Adicionar produto ou serviço"
        nomeItem={(p) => p.nome}
        novo={() => ({ id: novoId(), nome: '', preco: 0, custoUnitario: 0, volumeInicial: 0, crescimentoMensalAno1: 0, crescimentoAnualDepois: 0, inicioMes: 1, recorrente: false })}
        colunas={[
          { titulo: 'Nome', render: (p, u) => <Txt label="Nome do produto" value={p.nome} onChange={(nome) => u({ nome })} />, largura: '22%' },
          { titulo: 'Preço (R$)', render: (p, u) => <Num label={`Preço de ${p.nome || 'produto'}`} value={p.preco} onChange={(preco) => u({ preco })} /> },
          { titulo: 'Custo por unidade (R$)', render: (p, u) => <Num label={`Custo por unidade de ${p.nome || 'produto'}`} value={p.custoUnitario} onChange={(custoUnitario) => u({ custoUnitario })} /> },
          { titulo: 'Vendas no 1º mês', render: (p, u) => <Num label={`Vendas no primeiro mês de ${p.nome || 'produto'}`} value={p.volumeInicial} onChange={(volumeInicial) => u({ volumeInicial })} /> },
          { titulo: 'Cresce por mês no 1º ano (%)', render: (p, u) => <Num label={`Crescimento mensal no primeiro ano de ${p.nome || 'produto'}`} value={p.crescimentoMensalAno1} onChange={(crescimentoMensalAno1) => u({ crescimentoMensalAno1 })} /> },
          { titulo: 'Cresce por ano depois (%)', render: (p, u) => <Num label={`Crescimento anual depois do primeiro ano de ${p.nome || 'produto'}`} value={p.crescimentoAnualDepois} onChange={(crescimentoAnualDepois) => u({ crescimentoAnualDepois })} /> },
          { titulo: 'Começa no mês', render: (p, u) => <Num inteiro label={`Mês de início das vendas de ${p.nome || 'produto'}`} value={p.inicioMes} onChange={(inicioMes) => u({ inicioMes: Math.min(60, Math.max(1, inicioMes)) })} /> },
          {
            titulo: 'Assinatura?',
            render: (p, u) => (
              <input type="checkbox" aria-label={`${p.nome || 'Produto'} é assinatura`} checked={p.recorrente} onChange={(e) => u({ recorrente: e.target.checked })} />
            ),
          },
        ]}
      />

      <TabelaEditavel<Pessoa>
        titulo="Equipe"
        descricao="Pessoas contratadas e pró-labore dos sócios. Encargos incluem INSS, FGTS, férias, 13º e benefícios."
        itens={modelo.equipe}
        onChange={(equipe) => mudar({ equipe })}
        rotuloNovo="Adicionar cargo"
        nomeItem={(p) => p.cargo}
        novo={() => ({ id: novoId(), cargo: '', salario: 0, encargos: 0, inicioMes: 1, quantidade: 1 })}
        colunas={[
          { titulo: 'Cargo', render: (p, u) => <Txt label="Cargo" value={p.cargo} onChange={(cargo) => u({ cargo })} />, largura: '30%' },
          { titulo: 'Pessoas', render: (p, u) => <Num inteiro label={`Quantidade de ${p.cargo || 'pessoas'}`} value={p.quantidade} onChange={(quantidade) => u({ quantidade })} /> },
          { titulo: 'Salário (R$)', render: (p, u) => <Num label={`Salário de ${p.cargo || 'cargo'}`} value={p.salario} onChange={(salario) => u({ salario })} /> },
          { titulo: 'Encargos (%)', render: (p, u) => <Num label={`Encargos de ${p.cargo || 'cargo'}`} value={p.encargos} onChange={(encargos) => u({ encargos })} /> },
          { titulo: 'Começa no mês', render: (p, u) => <Num inteiro label={`Mês de contratação de ${p.cargo || 'cargo'}`} value={p.inicioMes} onChange={(inicioMes) => u({ inicioMes: Math.min(60, Math.max(1, inicioMes)) })} /> },
        ]}
      />

      <TabelaEditavel<CustoFixo>
        titulo="Custos fixos"
        descricao="O que você paga todo mês, vendendo ou não: aluguel, software, contador, internet."
        itens={modelo.custosFixos}
        onChange={(custosFixos) => mudar({ custosFixos })}
        rotuloNovo="Adicionar custo fixo"
        nomeItem={(c) => c.nome}
        novo={() => ({ id: novoId(), nome: '', valorMensal: 0, inicioMes: 1, reajusteAnual: 0 })}
        colunas={[
          { titulo: 'Descrição', render: (c, u) => <Txt label="Descrição do custo" value={c.nome} onChange={(nome) => u({ nome })} />, largura: '36%' },
          { titulo: 'Valor por mês (R$)', render: (c, u) => <Num label={`Valor mensal de ${c.nome || 'custo'}`} value={c.valorMensal} onChange={(valorMensal) => u({ valorMensal })} /> },
          { titulo: 'Começa no mês', render: (c, u) => <Num inteiro label={`Mês de início de ${c.nome || 'custo'}`} value={c.inicioMes} onChange={(inicioMes) => u({ inicioMes: Math.min(60, Math.max(1, inicioMes)) })} /> },
          { titulo: 'Reajuste por ano (%)', render: (c, u) => <Num label={`Reajuste anual de ${c.nome || 'custo'}`} value={c.reajusteAnual} onChange={(reajusteAnual) => u({ reajusteAnual })} /> },
        ]}
      />

      <TabelaEditavel<Investimento>
        titulo="Investimentos"
        descricao="Compras que duram mais de um ano: equipamentos, computadores, desenvolvimento do produto. A vida útil define a depreciação; use 0 para o que não se desgasta."
        itens={modelo.investimentos}
        onChange={(investimentos) => mudar({ investimentos })}
        rotuloNovo="Adicionar investimento"
        nomeItem={(i) => i.item}
        novo={() => ({ id: novoId(), item: '', valor: 0, mes: 1, vidaUtilMeses: 36 })}
        colunas={[
          { titulo: 'Item', render: (i, u) => <Txt label="Item do investimento" value={i.item} onChange={(item) => u({ item })} />, largura: '36%' },
          { titulo: 'Valor (R$)', render: (i, u) => <Num label={`Valor de ${i.item || 'investimento'}`} value={i.valor} onChange={(valor) => u({ valor })} /> },
          { titulo: 'Mês da compra', render: (i, u) => <Num inteiro label={`Mês da compra de ${i.item || 'investimento'}`} value={i.mes} onChange={(mes) => u({ mes: Math.min(60, Math.max(1, mes)) })} /> },
          { titulo: 'Vida útil (meses)', render: (i, u) => <Num inteiro label={`Vida útil de ${i.item || 'investimento'}`} value={i.vidaUtilMeses} onChange={(vidaUtilMeses) => u({ vidaUtilMeses })} /> },
        ]}
      />

      {avancado && (
        <TabelaEditavel<Captacao>
          titulo="Captações"
          descricao="Dinheiro de investidores (participação na empresa) ou empréstimos. Empréstimos são pagos em parcelas iguais de principal, com juros sobre o saldo. Informe o valuation pré-money de cada aporte para montar o cap table."
          itens={modelo.captacoes}
          onChange={(captacoes) => mudar({ captacoes })}
          rotuloNovo="Adicionar captação"
          nomeItem={(c) => c.descricao}
          novo={() => ({ id: novoId(), tipo: 'equity', descricao: '', valor: 0, mes: 1, jurosMensal: 0, prazoMeses: 12, carenciaMeses: 0 })}
          colunas={[
            {
              titulo: 'Tipo',
              render: (c, u) => (
                <select className="fin-select" aria-label={`Tipo de ${c.descricao || 'captação'}`} value={c.tipo} onChange={(e) => u({ tipo: e.target.value as Captacao['tipo'] })}>
                  <option value="equity">Investidor</option>
                  <option value="divida">Empréstimo</option>
                </select>
              ),
            },
            { titulo: 'Descrição', render: (c, u) => <Txt label="Descrição da captação" value={c.descricao} onChange={(descricao) => u({ descricao })} />, largura: '22%' },
            { titulo: 'Valor (R$)', render: (c, u) => <Num label={`Valor de ${c.descricao || 'captação'}`} value={c.valor} onChange={(valor) => u({ valor })} /> },
            { titulo: 'Mês', render: (c, u) => <Num inteiro label={`Mês de entrada de ${c.descricao || 'captação'}`} value={c.mes} onChange={(mes) => u({ mes: Math.min(60, Math.max(1, mes)) })} /> },
            { titulo: 'Pré-money (R$)', render: (c, u) => (c.tipo === 'equity' ? <Num label={`Valuation pré-money de ${c.descricao || 'aporte'}`} value={c.valuationPreMoney ?? 0} onChange={(valuationPreMoney) => u({ valuationPreMoney })} /> : <span className="muted">—</span>) },
            { titulo: 'Juros ao mês (%)', render: (c, u) => (c.tipo === 'divida' ? <Num label={`Juros mensais de ${c.descricao || 'empréstimo'}`} value={c.jurosMensal} onChange={(jurosMensal) => u({ jurosMensal })} /> : <span className="muted">—</span>) },
            { titulo: 'Parcelas', render: (c, u) => (c.tipo === 'divida' ? <Num inteiro label={`Parcelas de ${c.descricao || 'empréstimo'}`} value={c.prazoMeses} onChange={(prazoMeses) => u({ prazoMeses })} /> : <span className="muted">—</span>) },
            { titulo: 'Carência (meses)', render: (c, u) => (c.tipo === 'divida' ? <Num inteiro label={`Carência de ${c.descricao || 'empréstimo'}`} value={c.carenciaMeses} onChange={(carenciaMeses) => u({ carenciaMeses })} /> : <span className="muted">—</span>) },
          ]}
        />
      )}
    </>
  );
}
