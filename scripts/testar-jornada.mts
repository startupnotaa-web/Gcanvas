/**
 * Testa a lógica pura da jornada (apps/web/src/lib/journeyCore.ts): "Próximo passo" e contagem por etapa.
 * Uso: npx tsx scripts/testar-jornada.mts
 */
import { buildSteps, nextItem } from '../apps/web/src/lib/journeyCore.ts';

let falhas = 0;
const esperar = (nome: string, real: unknown, esperado: unknown) => {
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? '✓' : '✗'} ${nome}${ok ? '' : `\n    esperado: ${JSON.stringify(esperado)}\n    obtido:   ${JSON.stringify(real)}`}`);
};

const pct = (o: Record<string, number>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { pct_completo: v }]));
const proximo = (modules: Record<string, number>, pitch: number | null = 0) => {
  const n = nextItem(buildSteps(pct(modules), pitch));
  return n ? n.item.id : null;
};
const contagem = (modules: Record<string, number>, etapa: string) => {
  const s = buildSteps(pct(modules), 0).find((x) => x.id === etapa)!;
  return `${s.done} de ${s.total}`;
};

console.log('— Próximo passo = primeiro módulo incompleto na ordem da jornada, não o de maior progresso —');
esperar('nada começado → Ideação', proximo({}), 'ideacao');
esperar('Ideação 30%, Ideário 90% → Ideação (não o Ideário, que tem mais progresso)', proximo({ ideacao: 30, ideario: 90 }), 'ideacao');
esperar('Ideação 100%, Ideário 25% → Ideário', proximo({ ideacao: 100, ideario: 25 }), 'ideario');
esperar('Ideação e Ideário 100%, Avaliação 0%, Sumário 80% → Avaliação (não o Sumário)', proximo({ ideacao: 100, ideario: 100, pn_sumario: 80 }), 'swot');
esperar('Quadro todo 100%, Sumário 80%, Empresa 0% → Sumário', proximo({ ideacao: 100, ideario: 100, swot: 100, inovacao: 100, gerenciais: 100, kpi: 100, canvas: 100, pn_sumario: 80 }), 'pn_sumario');
const todos = Object.fromEntries(['ideacao', 'ideario', 'swot', 'inovacao', 'gerenciais', 'kpi', 'canvas', 'pn_sumario', 'pn_empresa', 'pn_produtos', 'pn_mercado', 'pn_marketing', 'pn_operacional', 'pn_pessoas', 'pn_tecnologia', 'pn_socioamb', 'pn_financeiro', 'pn_risco', 'pmf'].map((k) => [k, 100]));
esperar('todos os módulos 100% → Diagnóstico', proximo(todos), 'diagnostico');
esperar('todos 100% e pitch gerado → ainda Diagnóstico (página sem progresso salvo)', proximo(todos, 1), 'diagnostico');
esperar('só falta o PMF (módulo da Validação) → PMF', proximo({ ...todos, pmf: 40 }), 'pmf');
esperar('módulo ausente no backend conta como 0%', proximo({ ideacao: 100, swot: 50 }), 'ideario');

console.log('\n— Lateral: "X de Y módulos concluídos" —');
esperar('Ideação com Ideação 100% e Ideário 50% → 1 de 2 (e não 75%)', contagem({ ideacao: 100, ideario: 50 }, 'ideacao'), '1 de 2');
esperar('Modelagem sem nada → 0 de 5', contagem({}, 'modelagem'), '0 de 5');
esperar('Planejamento tem 11 módulos', contagem({}, 'planejamento'), '0 de 11');
esperar('Validação conta o PMF: 0 de 1, e 1 de 1 com PMF a 100%', [contagem({}, 'validacao'), contagem({ pmf: 100 }, 'validacao')], ['0 de 1', '1 de 1']);
const st = (m: Record<string, number>, e: string) => buildSteps(pct(m), 0).find((x) => x.id === e)!.status;
esperar('etapa com todos 100% → concluída', st({ ideacao: 100, ideario: 100 }, 'ideacao'), 'concluido');
esperar('etapa com um módulo a 100% e outro a 0% → em andamento', st({ ideacao: 100 }, 'ideacao'), 'andamento');
esperar('etapa sem nada → vazia', st({}, 'ideacao'), 'vazio');

console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.');
process.exitCode = falhas ? 1 : 0;
