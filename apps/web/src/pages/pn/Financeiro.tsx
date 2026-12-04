import { GlossarioResumo } from '../../components/GlossarioResumo';
 nick
import { lazy, Suspense, useId, useMemo, useState } from 'react';

import { useId, useMemo, useState } from 'react';
 main
import { useParams } from 'react-router-dom';
import {
  calcularFinancas, modeloDeLegado, normalizarModelo,
  type CenarioId, type ModeloFinanceiro, type Nivel,
} from '@gcanvas/shared';
import { ModuleLayout } from '../../components/ModuleLayout';
import { useProjectStore } from '../../store/useProjectStore';
import { Premissas } from './financeiro/Premissas';
import { CaptacaoChecklists } from './financeiro/CaptacaoChecklists';
import { InstrumentosCaptacao } from './financeiro/Instrumentos';
import { LatticeLoader } from '../../components/LatticeLoader';
import { Balanco, Dre, FluxoCaixa, Indicadores } from './financeiro/Relatorios';
import { UnitEconomicsView, ValuationView } from './financeiro/UnitValuation';

const Resultado = lazy(() => import('./financeiro/Resultado').then(({ Resultado }) => ({ default: Resultado })));

const MODULO = 'pn_financeiro';
const EMPTY: Record<string, any> = {};

type Aba = 'premissas' | 'resultado' | 'dre' | 'caixa' | 'unit' | 'balanco' | 'indicadores' | 'valuation';

const ABAS: { id: Aba; nome: string; nivel: Nivel }[] = [
  { id: 'premissas', nome: 'Premissas', nivel: 'ESSENCIAL' },
  { id: 'resultado', nome: 'Resultado e cenários', nivel: 'ESSENCIAL' },
  { id: 'dre', nome: 'DRE', nivel: 'TRACAO' },
  { id: 'caixa', nome: 'Fluxo de caixa', nivel: 'TRACAO' },
  { id: 'unit', nome: 'Unit economics', nivel: 'TRACAO' },
  { id: 'balanco', nome: 'Balanço', nivel: 'INVESTIDOR' },
  { id: 'indicadores', nome: 'Indicadores', nivel: 'INVESTIDOR' },
  { id: 'valuation', nome: 'Valuation e captação', nivel: 'INVESTIDOR' },
];

const NIVEIS: { id: Nivel; nome: string; texto: string }[] = [
  { id: 'ESSENCIAL', nome: 'Essencial', texto: 'Premissas, ponto de equilíbrio, burn rate, runway e cenários. Para quem está na ideia ou validando.' },
  { id: 'TRACAO', nome: 'Tração', texto: 'Acrescenta DRE, fluxo de caixa com prazos, captações e unit economics.' },
  { id: 'INVESTIDOR', nome: 'Investidor', texto: 'Acrescenta balanço patrimonial, indicadores, valuation e rodada de investimento.' },
];
const ORDEM_NIVEL: Record<Nivel, number> = { ESSENCIAL: 0, TRACAO: 1, INVESTIDOR: 2 };

const CENARIOS: { id: CenarioId; nome: string }[] = [
  { id: 'base', nome: 'Base' },
  { id: 'pessimista', nome: 'Pessimista' },
  { id: 'otimista', nome: 'Otimista' },
];

/** % concluído: o que vende, o que custa e com que dinheiro começa. */
function pctCompleto(m: ModeloFinanceiro): number {
  const vende = m.produtos.some((p) => p.preco > 0 && p.volumeInicial > 0);
  const custa = m.custosFixos.some((c) => c.valorMensal > 0) || m.equipe.some((p) => p.salario > 0);
  const capital = m.capitalInicial > 0 || m.investimentos.some((i) => i.valor > 0) || m.captacoes.some((c) => c.valor > 0);
  return (Number(vende) + Number(custa) + Number(capital)) * (100 / 3);
}

export function Financeiro() {
  const { id } = useParams<{ id: string }>();
  const campos = useProjectStore((s) => s.modules[MODULO]?.campos) ?? EMPTY;
  const updateFields = useProjectStore((s) => s.updateFields);
  const [aba, setAba] = useState<Aba>('premissas');
  const [cenario, setCenario] = useState<CenarioId>('base');
  const idNivel = useId();
  const idCen = useId();

  const modelo = useMemo<ModeloFinanceiro>(() => {
    if (campos.modelo) return normalizarModelo(campos.modelo);
    const receita = Number(campos.receita) || 0;
    const custos = Number(campos.custos) || 0;
    const investimento = Number(campos.investimento) || 0;
    return receita || custos || investimento ? modeloDeLegado(receita, custos, investimento) : normalizarModelo(null);
  }, [campos.modelo, campos.receita, campos.custos, campos.investimento]);

  const resultado = useMemo(() => calcularFinancas(modelo), [modelo]);

  const mudar = (parcial: Partial<ModeloFinanceiro>) => {
    const novo = normalizarModelo({ ...modelo, ...parcial });
    const r = calcularFinancas(novo);
    // Os três campos antigos continuam preenchidos: exportação, pitch e resumo do projeto os leem.
    updateFields(
      MODULO,
      {
        modelo: novo,
        receita: r.resumo.receitaMediaMensalAno1 > 0 ? String(Math.round(r.resumo.receitaMediaMensalAno1)) : '',
        custos: r.resumo.custoMedioMensalAno1 > 0 ? String(Math.round(r.resumo.custoMedioMensalAno1)) : '',
        investimento: r.resumo.necessidadeCapital > 0 ? String(Math.round(r.resumo.necessidadeCapital)) : '',
      },
      pctCompleto(novo),
    );
  };

  const abasVisiveis = ABAS.filter((a) => ORDEM_NIVEL[a.nivel] <= ORDEM_NIVEL[modelo.nivel]);
  const abaAtual = abasVisiveis.some((a) => a.id === aba) ? aba : 'premissas';
  const usaCenario = ['dre', 'caixa', 'balanco', 'indicadores'].includes(abaAtual);
  const r = resultado.cenarios[cenario];

  return (
    <ModuleLayout
      projectId={id!}
      moduleId={MODULO}
      moduleName="Plano financeiro"
      framework="Projeções, viabilidade e valuation"
      bannerText="O plano financeiro junta as estratégias em números. Comece pelo essencial: o que você vende, quanto custa operar e com quanto dinheiro começa. Os cálculos são feitos pelo sistema a partir das suas premissas."
      basePath="pn"
      progressText="Preencha o que você vende, os custos e o capital inicial."
    >
      <GlossarioResumo moduleId="pn_financeiro" />
      <fieldset className="fin-nivel">
        <legend id={idNivel}>Profundidade da análise</legend>
        <div className="choices">
          {NIVEIS.map((n) => (
            <label key={n.id} className="choice">
              <input
                type="radio"
                name={idNivel}
                value={n.id}
                checked={modelo.nivel === n.id}
                onChange={() => mudar({ nivel: n.id })}
              />
              <span className="choice__mark" aria-hidden="true" />
              <span className="choice__body">
                <span className="choice__title">{n.nome}</span>
                <span className="choice__meta">{n.texto}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="tabs" role="tablist" aria-label="Partes do plano financeiro">
        {abasVisiveis.map((a) => (
          <button
            key={a.id}
            type="button"
            role="tab"
            id={`fin-tab-${a.id}`}
            aria-selected={abaAtual === a.id}
            aria-controls="fin-painel"
            className="tabs__tab"
            onClick={() => setAba(a.id)}
          >
            {a.nome}
          </button>
        ))}
      </div>

      <div id="fin-painel" role="tabpanel" aria-labelledby={`fin-tab-${abaAtual}`}>
        {usaCenario && (
          <div className="fin-cenario">
            <label htmlFor={idCen}>Cenário</label>
            <select id={idCen} className="fin-select" value={cenario} onChange={(e) => setCenario(e.target.value as CenarioId)}>
              {CENARIOS.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          </div>
        )}
        {abaAtual === 'premissas' && <Premissas modelo={modelo} mudar={mudar} />}
        {abaAtual === 'resultado' && (
          <Suspense fallback={<p role="status" className="muted"><LatticeLoader size={20} label="" /> Carregando resultados…</p>}>
            <Resultado modelo={modelo} resultado={resultado} mudar={mudar} />
          </Suspense>
        )}
        {abaAtual === 'dre' && <Dre r={r} />}
        {abaAtual === 'caixa' && <FluxoCaixa r={r} />}
        {abaAtual === 'unit' && <UnitEconomicsView modelo={modelo} resultado={resultado} mudar={mudar} />}
        {abaAtual === 'balanco' && <Balanco r={r} />}
        {abaAtual === 'indicadores' && <Indicadores r={r} />}
        {abaAtual === 'valuation' && <ValuationView modelo={modelo} resultado={resultado} mudar={mudar} />}
        {abaAtual === 'valuation' && <InstrumentosCaptacao modelo={modelo} mudar={mudar} />}
        {abaAtual === 'valuation' && <CaptacaoChecklists modelo={modelo} mudar={mudar} />}
      </div>

      <p className="fin-aviso">
        Projeções para planejamento, calculadas a partir das suas premissas. Impostos são simplificados como percentual sobre a
        receita. Não substituem as demonstrações e a orientação tributária de um contador.
      </p>
    </ModuleLayout>
  );
}
