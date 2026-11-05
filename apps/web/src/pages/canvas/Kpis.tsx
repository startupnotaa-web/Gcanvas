import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { Badge } from '../../components/Badge';
import { useModule } from '../../lib/useModule';

/**
 * Primeiro número que aparece no texto, no formato brasileiro: "4.000" é quatro mil,
 * "1.500,50" é mil e quinhentos e cinquenta centavos, "2,5" é dois e meio. 0 se não houver número.
 */
const firstNumber = (text: unknown) => {
  if (typeof text !== 'string') return 0;
  const m = text.match(/\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/);
  if (!m) return 0;
  return parseFloat(m[0].replace(/\./g, '').replace(',', '.'));
};

const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

export function Kpis() {
  const { id } = useParams<{ id: string }>();
  const { campos, set } = useModule('kpi', 4);

  const inv = firstNumber(campos.investimentos);
  const fatur = firstNumber(campos.faturamento);
  const lucro = firstNumber(campos.lucro);
  const custos = firstNumber(campos.custos);

  // Se a resposta de margem tem "%", o número é a margem; senão, é o lucro em reais por mês.
  const emPercentual = typeof campos.lucro === 'string' && campos.lucro.includes('%');
  const razao = emPercentual ? lucro / 100 : fatur > 0 ? lucro / fatur : 0; // margem como fração
  const lucroMensal = emPercentual ? fatur * razao : lucro;

  // Estimativas a partir do PRIMEIRO número de cada campo de texto. Só aparecem quando dá para calcular.
  const margem = razao > 0 ? `${nf.format(razao * 100)}%` : '—';
  const payback = lucroMensal > 0 && inv > 0 ? `${nf.format(inv / lucroMensal)} meses` : '—';
  const equilibrio = razao > 0 && custos > 0 ? brl.format(custos / razao) : '—';
  const showPanel = inv > 0 || fatur > 0 || lucro > 0;

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="kpi"
      moduleName="Indicadores-chave"
      framework="Unit Economics + Ponto de Equilíbrio"
      bannerText="Métrica de vaidade sobe sempre e não ajuda a decidir. Métrica acionável muda conforme o que você faz. Prefira as segundas."
    >
      <Field
        label="Quanto dinheiro você precisa para começar e em quê?"
        hint="Use preços de cotação reais, não estimativas otimistas."
        rows={3}
        value={campos.investimentos || ''}
        onChange={(v) => set('investimentos', v)}
      />
      <Field
        label="Quais são os seus custos?"
        hint="Separe os fixos dos variáveis e diga quanto custa cada unidade entregue."
        rows={3}
        value={campos.custos || ''}
        onChange={(v) => set('custos', v)}
      />
      <Field
        label="Quanto você espera faturar por mês?"
        hint="Explique de onde vem o número de vendas."
        rows={3}
        value={campos.faturamento || ''}
        onChange={(v) => set('faturamento', v)}
      />
      <Field
        label="Que margem de lucro você espera?"
        hint="Pode incluir o ponto de equilíbrio e em quanto tempo o investimento volta."
        rows={3}
        value={campos.lucro || ''}
        onChange={(v) => set('lucro', v)}
      />

      {showPanel && (
        <section className="module__section" aria-labelledby="kpi-calc">
          <div className="module__section-head">
            <h2 id="kpi-calc">Estimativas a partir do que você escreveu</h2>
            <Badge variant="info">Estimativa</Badge>
          </div>
          <p className="muted">
            O painel usa o primeiro número de cada resposta acima. Se uma resposta tem vários números, confira o cálculo à mão.
          </p>
          <div className="kpis">
            <div className="kpi"><span className="kpi__label">Margem</span><span className="kpi__value">{margem}</span></div>
            <div className="kpi"><span className="kpi__label">Ponto de equilíbrio</span><span className="kpi__value">{equilibrio}</span></div>
            <div className="kpi"><span className="kpi__label">Prazo para recuperar o investimento</span><span className="kpi__value">{payback}</span></div>
          </div>
        </section>
      )}
    </ModuleLayout>
  );
}
