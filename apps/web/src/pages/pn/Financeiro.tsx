import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { NumberField } from '../../components/NumberField';
import { FinancialPanel } from '../../components/FinancialPanel';
import { FinancialCharts } from '../../components/FinancialCharts';
import { useModule } from '../../lib/useModule';

export function Financeiro() {
  const { id } = useParams<{ id: string }>();
  // 3 campos numéricos: o total precisa ser 3 para o módulo chegar a 100% (antes era 5 e travava em 60%).
  const { campos, set } = useModule('pn_financeiro', 3);

  const receita = Number(campos.receita) || 0;
  const custos = Number(campos.custos) || 0;
  const investimento = Number(campos.investimento) || 0;

  // O NumberField chama onChange(0) ao sair do campo mesmo sem edição. Sem esta guarda, apenas passar
  // por um campo vazio o marcaria como preenchido. Só grava quando o valor muda de verdade.
  const grava = (campo: string, atual: number) => (valor: number) => {
    if (valor === atual) return;
    set(campo, String(valor));
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="pn_financeiro"
      moduleName="Plano financeiro"
      framework="Projeções e viabilidade"
      bannerText="O plano financeiro junta as estratégias em números. Sem viabilidade econômica não há negócio: estime o investimento inicial, a receita e os custos."
      basePath="pn"
    >
      <NumberField
        label="De quanto dinheiro você precisa para começar ou crescer?"
        hint="É o investimento inicial."
        prefix="R$"
        value={investimento}
        onChange={grava('investimento', investimento)}
      />
      <NumberField
        label="Quanto você espera faturar por mês, em média, no primeiro ano?"
        prefix="R$"
        value={receita}
        onChange={grava('receita', receita)}
      />
      <NumberField
        label="Quanto você espera gastar por mês, em média?"
        hint="Some os custos fixos (aluguel, salários) e variáveis (impostos, matéria-prima)."
        prefix="R$"
        value={custos}
        onChange={grava('custos', custos)}
      />

      <FinancialPanel receitaMensal={receita} custosMensais={custos} investimentoInicial={investimento} />
      <FinancialCharts receitaMensal={receita} custosMensais={custos} />
    </ModuleLayout>
  );
}
