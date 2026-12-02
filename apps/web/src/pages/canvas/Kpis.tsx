import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { routes } from '../../lib/routes';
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

/** Uma caixa do quadro (bloco 6), com as perguntas que a compõem. */
function Caixa({ titulo, id, children }: { titulo: string; id: string; children: ReactNode }) {
  return (
    <section className="gestao" aria-labelledby={`kpi-${id}`}>
      <div className="gestao__head"><h2 id={`kpi-${id}`}>{titulo}</h2></div>
      <div className="gestao__campos fields-aligned">{children}</div>
    </section>
  );
}

/**
 * Indicadores-chave do quadro: três números de viabilidade inicial e a métrica principal, o número que
 * mostra se o negócio está funcionando. Ponto de equilíbrio e prazo de retorno não são perguntados aqui:
 * o Plano financeiro os calcula. Os campos antigos mantêm os nomes, para preservar o que já foi salvo.
 */
export function Kpis() {
  const { id } = useParams<{ id: string }>();
  const { campos, set } = useModule('kpi', 5);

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
      framework="Métricas acionáveis (Lean Analytics) e viabilidade inicial"
      bannerText="Quatro números resumem o negócio no quadro: quanto custa começar, quanto custa entregar e quanto sobra, quanto você espera faturar e qual métrica mostra que o negócio está dando certo. Prefira métricas acionáveis, que mudam conforme o que você faz, às de vaidade, que sobem sempre. Ponto de equilíbrio e prazo de retorno são calculados no Plano financeiro."
    >
      <Caixa titulo="Investimento inicial" id="investimento">
        <Field
          label="Quanto dinheiro você precisa para começar e em quê?"
          hint="Use preços de cotação reais, não estimativas otimistas."
          rows={3}
          value={campos.investimentos || ''}
          onChange={(v) => set('investimentos', v)}
        />
      </Caixa>

      <Caixa titulo="Custos e margem" id="custos">
        <Field
          label="Quanto custa operar e entregar cada venda?"
          hint="Separe os custos fixos (por mês) dos variáveis (por unidade entregue)."
          rows={3}
          value={campos.custos || ''}
          onChange={(v) => set('custos', v)}
        />
        <Field
          label="Quanto sobra de cada venda?"
          hint="A margem: em reais por mês ou em porcentagem do faturamento."
          rows={3}
          value={campos.lucro || ''}
          onChange={(v) => set('lucro', v)}
        />
      </Caixa>

      <Caixa titulo="Faturamento esperado" id="faturamento">
        <Field
          label="Quanto você espera faturar por mês?"
          hint="Explique de onde vem o número: quantas vendas, a que preço."
          rows={3}
          value={campos.faturamento || ''}
          onChange={(v) => set('faturamento', v)}
        />
      </Caixa>

      <Caixa titulo="Métrica principal" id="metrica">
        <Field
          label="Que número mostra que o negócio está dando certo, e qual a meta em 12 meses?"
          hint="Uma métrica acionável, que muda com o que vocês fazem. Ex.: produtores que usam o app toda semana, de 0 para 300. Downloads e seguidores costumam ser métricas de vaidade."
          rows={3}
          value={campos.metricaPrincipal || ''}
          onChange={(v) => set('metricaPrincipal', v)}
        />
      </Caixa>

      {showPanel && (
        <section className="module__section" aria-labelledby="kpi-calc">
          <div className="module__section-head">
            <h2 id="kpi-calc">Estimativas a partir do que você escreveu</h2>
            <Badge variant="info">Estimativa</Badge>
          </div>
          <p className="muted">
            Conta rápida com o primeiro número de cada resposta acima; confira à mão se uma resposta tem vários números.
            O cálculo completo, mês a mês, fica no <Link to={routes.pn(id!, 'pn_financeiro')}>Plano financeiro</Link>.
          </p>
          <div className="kpis modelagem-kpis">
            <div className="kpi"><span className="kpi__label">Margem</span><span className="kpi__value">{margem}</span></div>
            <div className="kpi"><span className="kpi__label">Ponto de equilíbrio</span><span className="kpi__value">{equilibrio}</span></div>
            <div className="kpi"><span className="kpi__label">Prazo para recuperar o investimento</span><span className="kpi__value">{payback}</span></div>
          </div>
        </section>
      )}
    </ModuleLayout>
  );
}
