import { useParams } from 'react-router-dom';
import { useProjectStore } from '../../store/useProjectStore';
import { ModuleLayout } from '../../components/ModuleLayout';
import { NumberField } from '../../components/NumberField';
import { FinancialPanel } from '../../components/FinancialPanel';
import { FinancialCharts } from '../../components/FinancialCharts';

export function Financeiro() {
  const { id } = useParams<{ id: string }>();
  const { modules, updateField } = useProjectStore();

  const moduloId = 'pn_financeiro';
  const data = modules[moduloId]?.campos || {};

  const handleFieldChange = (field: string, value: number) => {
    updateField(moduloId, field, String(value), 5);
  };

  // Convert string data to numbers for the panel and charts
  const receita = Number(data['receita']) || 0;
  const custos = Number(data['custos']) || 0;
  const investimento = Number(data['investimento']) || 0;

  return (
    <ModuleLayout
      projectId={id!}
      moduleId={moduloId}
      moduleName="Plano Financeiro"
      icon="⑩"
      color="#FFDF00"
      framework="Projeções & Viabilidade"
      bannerText="O plano financeiro consolida todas as estratégias em números. Sem viabilidade econômica, não há negócio. Estime as receitas, custos fixos e variáveis, e o investimento inicial."
      basePath="pn"
      prevModule={{ id: 'pn_socioamb', name: 'Socioambiental' }}
      nextModule={{ id: 'pn_risco', name: 'Riscos' }}
    >
      <FinancialPanel
        receitaMensal={receita}
        custosMensais={custos}
        investimentoInicial={investimento}
      />

      <NumberField
        label="Investimento Inicial Estimado"
        hint="De quanto capital você precisa para começar ou expandir?"
        prefix="R$"
        value={investimento}
        onChange={(val) => handleFieldChange('investimento', val)}
      />
      <NumberField
        label="Receita Mensal Projetada (Média)"
        hint="Quanto a empresa espera faturar por mês em média no primeiro ano?"
        prefix="R$"
        value={receita}
        onChange={(val) => handleFieldChange('receita', val)}
      />
      <NumberField
        label="Custos Mensais Projetados (Média)"
        hint="Qual a soma dos custos fixos (ex: aluguel, salários) e variáveis (ex: impostos, matéria-prima) mensais?"
        prefix="R$"
        value={custos}
        onChange={(val) => handleFieldChange('custos', val)}
      />

      <FinancialCharts receitaMensal={receita} custosMensais={custos} />
    </ModuleLayout>
  );
}
