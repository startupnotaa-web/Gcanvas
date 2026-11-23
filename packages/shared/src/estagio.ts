/**
 * Estágio da startup a partir de evidências, no modelo de maturidade Ideação → Validação → Tração →
 * Crescimento → Escala (referência: estágios da Lean VC publicados pelo Sebrae Startups).
 * O estágio "comprovado" só avança quando os critérios de saída do anterior estão cumpridos. Critérios
 * que dependem de números da operação real são marcados pela pessoa ("declarados").
 */
import { lerHipoteses, resumirHipoteses } from './hipoteses';

export type EstagioId = 'Ideacao' | 'Validacao' | 'Tracao' | 'Crescimento' | 'Escala';

export const ESTAGIOS_STARTUP: { id: EstagioId; nome: string; recursos: string }[] = [
  { id: 'Ideacao', nome: 'Ideação', recursos: 'recursos próprios' },
  { id: 'Validacao', nome: 'Validação', recursos: 'editais e subvenção' },
  { id: 'Tracao', nome: 'Tração', recursos: 'capital semente' },
  { id: 'Crescimento', nome: 'Crescimento', recursos: 'séries A e B' },
  { id: 'Escala', nome: 'Escala', recursos: 'série C em diante' },
];

export type ChaveDeclarada = 'crescimento10' | 'repetivel' | 'crescimentoAnual' | 'unitSaudavel';

export const MODULO_ESTAGIO = 'estagio';

export interface Criterio {
  id: string;
  texto: string;
  ok: boolean;
  /** "evidencia" = calculado dos dados; "declarado" = a pessoa marca. */
  fonte: 'evidencia' | 'declarado';
  chave?: ChaveDeclarada;
}

export interface AvaliacaoEstagio {
  atual: EstagioId;
  indice: number;
  proximo: EstagioId | null;
  /** Critérios para sair do estágio atual. */
  criterios: Criterio[];
}

interface Entradas {
  hipoteses?: unknown;
  pmf?: unknown;
  estagio?: unknown;
}

export function avaliarEstagio({ hipoteses, pmf, estagio }: Entradas): AvaliacaoEstagio {
  const lista = lerHipoteses(hipoteses);
  const r = resumirHipoteses(lista);
  const houveVenda = lista.some((h) => !h.pendente && h.evidencias.some((e) => e.tipo === 'venda' && e.apoia !== false));
  const ellis = (pmf as { seanEllis?: { muito?: number; pouco?: number; nada?: number } } | null)?.seanEllis;
  const totalEllis = (Number(ellis?.muito) || 0) + (Number(ellis?.pouco) || 0) + (Number(ellis?.nada) || 0);
  const pmfOk = totalEllis >= 40 && (Number(ellis?.muito) || 0) / totalEllis >= 0.4;
  const declarados = ((estagio as { declarados?: Partial<Record<ChaveDeclarada, boolean>> } | null)?.declarados) ?? {};
  const dec = (k: ChaveDeclarada) => declarados[k] === true;

  const saida: Criterio[][] = [
    [{ id: 'testou', texto: 'Pelo menos uma hipótese testada com evidência', ok: r.comEvidencia >= 1, fonte: 'evidencia' }],
    [
      { id: 'problema', texto: 'Problema validado', ok: r.validadasPorCategoria.problema >= 1, fonte: 'evidencia' },
      { id: 'cliente', texto: 'Cliente validado', ok: r.validadasPorCategoria.cliente >= 1, fonte: 'evidencia' },
      { id: 'solucao', texto: 'Solução validada', ok: r.validadasPorCategoria.solucao >= 1, fonte: 'evidencia' },
      { id: 'vendas', texto: 'Primeiras vendas registradas', ok: houveVenda || r.validadasPorCategoria.receita >= 1, fonte: 'evidencia' },
    ],
    [
      { id: 'repetivel', texto: 'Venda repetível: clientes novos chegam pelo mesmo canal, sem esforço heroico', ok: dec('repetivel'), fonte: 'declarado', chave: 'repetivel' },
      { id: 'crescimento10', texto: 'Receita cresce pelo menos 10% ao mês há 3 meses', ok: dec('crescimento10'), fonte: 'declarado', chave: 'crescimento10' },
    ],
    [
      { id: 'pmf', texto: 'Ajuste ao mercado: 40% ou mais "muito desapontados" no teste de Sean Ellis, com pelo menos 40 respostas', ok: pmfOk, fonte: 'evidencia' },
      { id: 'unitSaudavel', texto: 'Unit economics saudáveis (LTV pelo menos 3 vezes o CAC)', ok: dec('unitSaudavel'), fonte: 'declarado', chave: 'unitSaudavel' },
    ],
    [{ id: 'crescimentoAnual', texto: 'Crescimento de 100% a 200% ao ano', ok: dec('crescimentoAnual'), fonte: 'declarado', chave: 'crescimentoAnual' }],
  ];

  let indice = 0;
  while (indice < ESTAGIOS_STARTUP.length - 1 && saida[indice].every((c) => c.ok)) indice++;
  return {
    atual: ESTAGIOS_STARTUP[indice].id,
    indice,
    proximo: indice < ESTAGIOS_STARTUP.length - 1 ? ESTAGIOS_STARTUP[indice + 1].id : null,
    criterios: indice < ESTAGIOS_STARTUP.length - 1 ? saida[indice] : [],
  };
}
