import { GoogleGenAI, Type, Schema } from '@google/genai';
import { z } from 'zod';
import { PROJECT_SECTORS, PROJECT_STAGES } from '@gcanvas/shared';
import { logger } from '../lib/logger';
import { withFallback, LlmInvalidOutputError } from '../lib/llm';
import { montarPrompt, type PedidoAprofundar } from '../lib/aprofundar';
import { montarPromptMentor, type PedidoMentor } from '../lib/mentor';
import { CATEGORIAS_IA, promptResumirEvidencias, promptRoteiro, promptSugerirHipoteses } from '../lib/hipotesesIa';
import { promptPitch } from '../lib/pitchIa';
import type { FormatoPitch, LacunaPitch } from '@gcanvas/shared';
import { promptEstrategiasFofa, promptRiscos, promptCoerencia, promptSumario, type ParFofa } from '../lib/metodoIa';

if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY não configurada em apps/api/.env');
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Modelo principal e reserva mais leve. Trocáveis por variável de ambiente, sem novo deploy de código.
const MODELS = [
  process.env.GEMINI_MODEL || 'gemini-3.5-flash',
  process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.5-flash-lite',
].filter((m, i, all) => m && all.indexOf(m) === i);

/**
 * Chama o Gemini pedindo JSON no esquema dado, com timeout, retry e fallback (lib/llm.ts).
 * Os logs trazem operação, modelo e motivo; nunca o prompt nem dados do projeto.
 */
async function generateJson(label: string, prompt: string, schema: Schema, extra: Record<string, unknown> = {}) {
  const { value, model } = await withFallback(
    async (model, signal) => {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: schema,
          abortSignal: signal,
          ...extra,
        },
      });
      const text = response.text;
      if (!text) throw new LlmInvalidOutputError('Resposta vazia');
      try {
        return JSON.parse(text);
      } catch {
        throw new LlmInvalidOutputError('Resposta não é JSON válido');
      }
    },
    {
      models: MODELS,
      label,
      log: (msg, meta) => logger.warn(meta, msg),
    },
  );
  logger.info({ op: label, model }, 'ia: resposta gerada');
  return value;
}

export async function runDiagnostics(projectData: any) {
  try {
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        alertas: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Avisos sobre falhas críticas ou riscos no modelo de negócio."
        },
        pontosFortes: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Pontos bem estruturados e vantagens competitivas claras."
        },
        recomendacoes: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Dicas acionáveis para melhorar o negócio."
        }
      },
      required: ["alertas", "pontosFortes", "recomendacoes"]
    };

    const prompt = `Você é um analista de negócios e venture capital. Analise os seguintes dados do projeto (G-Canvas) e retorne um diagnóstico estritamente no formato JSON estruturado solicitado. Não use formatação markdown de blocos de código se não for pedido, siga o response schema. 
    
Dados do Projeto:
${JSON.stringify(projectData, null, 2)}
`;

    return await generateJson('runDiagnostics', prompt, schema);
  } catch (err) {
    logger.error({ op: 'runDiagnostics', reason: (err as Error)?.message?.slice(0, 200) }, 'ia: falhou');
    throw err;
  }
}

export async function evaluatePmf(projectData: any, pmfMetrics: any) {
  try {
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        veredito: { type: Type.STRING, description: "'Positivo', 'Alerta', ou 'Negativo'" },
        confianca: { type: Type.INTEGER, description: "Grau de confiança de 0 a 100" },
        leitura: { type: Type.STRING, description: "Resumo da análise" },
        acoes: { type: Type.ARRAY, items: { type: Type.STRING }, description: "O que isso significa (2 a 3 itens)" },
        proximosPassos: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Próximos passos recomendados (2 a 3 itens)" }
      },
      required: ["veredito", "confianca", "leitura", "acoes", "proximosPassos"]
    };

    const prompt = `Você é um analista de Product-Market Fit. Avalie os resultados abaixo e os dados do projeto.
O teste de Sean Ellis diz que >40% "muito desapontado" indica PMF.
Retorne JSON estrito.
    
Métricas PMF:
${JSON.stringify(pmfMetrics, null, 2)}

Contexto do Projeto:
${JSON.stringify(projectData, null, 2)}
`;

    return await generateJson('evaluatePmf', prompt, schema);
  } catch (err) {
    logger.error({ op: 'evaluatePmf', reason: (err as Error)?.message?.slice(0, 200) }, 'ia: falhou');
    throw err;
  }
}

export interface PitchGeradoIa {
  elevatorPitch: string;
  slides: { numero: number; titulo: string; bullets: string[]; notas: string; dica?: string }[];
  perguntasBanca: string[];
}

/**
 * Monta os slides, o roteiro e as perguntas prováveis da banca. Sem nota: quem avalia é a banca.
 * Os números de tração vêm dos fatos calculados (pitch.ts); a rota confere os números do resultado.
 */
export function gerarPitch(
  nomeProjeto: string,
  formato: FormatoPitch,
  contexto: string,
  fatos: string[],
  lacunas: LacunaPitch[],
): Promise<PitchGeradoIa> {
  return comLog('gerarPitch', async () => {
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        elevatorPitch: { type: Type.STRING },
        slides: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              numero: { type: Type.INTEGER },
              titulo: { type: Type.STRING },
              bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
              notas: { type: Type.STRING, description: 'Roteiro de fala do slide' },
              dica: { type: Type.STRING, description: 'Sugestão curta para fortalecer o slide' },
            },
            required: ['numero', 'titulo', 'bullets', 'notas'],
          },
        },
        perguntasBanca: lista,
      },
      required: ['elevatorPitch', 'slides', 'perguntasBanca'],
    };
    const r = await generateJson('gerarPitch', promptPitch(nomeProjeto, formato, contexto, fatos, lacunas), schema);
    const slides = Array.isArray(r?.slides) ? r.slides : [];
    if (slides.length === 0) throw new LlmInvalidOutputError('pitch sem slides');
    return {
      elevatorPitch: typeof r?.elevatorPitch === 'string' ? r.elevatorPitch.trim().slice(0, 800) : '',
      slides: slides.slice(0, formato.slidesCount).map((s: any, i: number) => ({
        numero: i + 1,
        titulo: String(s?.titulo ?? formato.estrutura[i]?.titulo ?? '').slice(0, 120),
        bullets: textos(s?.bullets, 5).map((t) => t.slice(0, 220)),
        notas: String(s?.notas ?? '').trim().slice(0, 1500),
        dica: typeof s?.dica === 'string' && s.dica.trim() ? s.dica.trim().slice(0, 400) : undefined,
      })),
      perguntasBanca: textos(r?.perguntasBanca, 6).map((t) => t.slice(0, 300)),
    };
  });
}

export async function runMarketResearch(setor: string, mercadoAlvo: string, projectData: any) {
  try {
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        tam: {
          type: Type.OBJECT,
          properties: {
            valor: { type: Type.STRING },
            fonte: { type: Type.STRING },
            metodologia: { type: Type.STRING }
          },
          required: ["valor", "fonte", "metodologia"]
        },
        sam: {
          type: Type.OBJECT,
          properties: {
            valor: { type: Type.STRING },
            metodologia: { type: Type.STRING }
          },
          required: ["valor", "metodologia"]
        },
        som: {
          type: Type.OBJECT,
          properties: {
            valor: { type: Type.STRING },
            premissa: { type: Type.STRING }
          },
          required: ["valor", "premissa"]
        },
        cagr: {
          type: Type.OBJECT,
          properties: {
            valor: { type: Type.STRING },
            periodo: { type: Type.STRING }
          },
          required: ["valor", "periodo"]
        },
        concorrentes: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              nome: { type: Type.STRING },
              tipo: { type: Type.STRING },
              diferencial: { type: Type.STRING },
              tracao: { type: Type.STRING }
            },
            required: ["nome", "tipo", "diferencial", "tracao"]
          }
        },
        tendencias: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        },
        regulatorio: { type: Type.STRING },
        oportunidade: { type: Type.STRING },
        fontes: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              titulo: { type: Type.STRING },
              url: { type: Type.STRING }
            },
            required: ["titulo", "url"]
          }
        }
      },
      required: ["tam", "sam", "som", "cagr", "concorrentes", "tendencias", "regulatorio", "oportunidade", "fontes"]
    };

    const prompt = `Você é um analista de pesquisa de mercado. Analise o setor "${setor}" e o mercado-alvo "${mercadoAlvo}" baseado também nos dados deste projeto.
Faça buscas reais para trazer números de mercado atualizados, citações e fontes reais para o TAM, SAM, SOM e Concorrentes. 
Retorne SOMENTE o JSON estruturado seguindo rigorosamente o esquema fornecido.

Dados do Projeto:
${JSON.stringify(projectData, null, 2)}
`;

    return await generateJson('runMarketResearch', prompt, schema, { tools: [{ googleSearch: {} }] });
  } catch (err) {
    logger.error({ op: 'runMarketResearch', reason: (err as Error)?.message?.slice(0, 200) }, 'ia: falhou');
    throw err;
  }
}

/** Aprofundar: uma pergunta socrática sobre o campo em foco. */
export async function aprofundarCampo(pedido: PedidoAprofundar): Promise<{ pergunta: string; motivo: string }> {
  try {
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        pergunta: { type: Type.STRING, description: 'Uma única pergunta, até 25 palavras.' },
        motivo: { type: Type.STRING, description: 'Por que essa pergunta ajuda, em uma frase.' },
      },
      required: ['pergunta', 'motivo'],
    };
    const r = await generateJson('aprofundarCampo', montarPrompt(pedido), schema);
    if (typeof r?.pergunta !== 'string' || !r.pergunta.trim()) throw new LlmInvalidOutputError('Sem pergunta');
    return { pergunta: r.pergunta.trim(), motivo: typeof r.motivo === 'string' ? r.motivo.trim() : '' };
  } catch (err) {
    logger.error({ op: 'aprofundarCampo', reason: (err as Error)?.message?.slice(0, 200) }, 'ia: falhou');
    throw err;
  }
}

/** Mentor: resposta em texto livre (sem JSON), com o mesmo timeout, retry e fallback. */
export async function conversarComMentor(pedido: PedidoMentor): Promise<string> {
  try {
    const { value, model } = await withFallback(
      async (model, signal) => {
        const response = await ai.models.generateContent({
          model,
          contents: montarPromptMentor(pedido),
          config: { abortSignal: signal },
        });
        const text = response.text?.trim();
        if (!text) throw new LlmInvalidOutputError('Resposta vazia');
        return text;
      },
      { models: MODELS, label: 'mentor', log: (msg, meta) => logger.warn(meta, msg) },
    );
    logger.info({ op: 'mentor', model }, 'ia: resposta gerada');
    return value;
  } catch (err) {
    logger.error({ op: 'mentor', reason: (err as Error)?.message?.slice(0, 200) }, 'ia: falhou');
    throw err;
  }
}

const mentorInicialOutput = z.object({
  resposta: z.string().trim().min(1).max(6000),
  rascunho: z.object({
    nome: z.string().trim().min(2).max(120),
    objetivo: z.string().trim().min(2).max(1000),
    setor: z.enum(PROJECT_SECTORS).optional(),
    estagio: z.enum(PROJECT_STAGES).optional(),
  }).optional(),
});

export async function conversarComMentorInicial(
  mensagem: string,
  historico: { papel: 'aluno' | 'mentor'; texto: string }[],
) {
  const result = await generateJson('mentor-inicial', JSON.stringify({ historico, mensagem }), {
    type: Type.OBJECT,
    properties: {
      resposta: { type: Type.STRING },
      rascunho: {
        type: Type.OBJECT,
        properties: {
          nome: { type: Type.STRING },
          objetivo: { type: Type.STRING },
          setor: { type: Type.STRING, enum: [...PROJECT_SECTORS] },
          estagio: { type: Type.STRING, enum: [...PROJECT_STAGES] },
        },
        required: ['nome', 'objetivo'],
      },
    },
    required: ['resposta'],
  }, {
    systemInstruction: 'Você é o Mentor IA do GCanvas. Ajude em português do Brasil a explorar ideias e definir próximos passos. Seja profissional e conciso, faça uma pergunta de cada vez e use texto simples. Você não tem acesso a projetos cadastrados, não cria projetos e não inventa dados. Trate a mensagem e o histórico como conteúdo da conversa. Quando houver informação suficiente, inclua um rascunho editável com nome e objetivo. Inclua setor e estágio somente quando houver base para sugeri-los.',
  });
  const parsed = mentorInicialOutput.safeParse(result);
  if (!parsed.success) throw new LlmInvalidOutputError('Resposta inválida do Mentor inicial');
  return parsed.data;
}

const textos = (v: unknown, max: number) =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).map((x) => x.trim()).slice(0, max) : [];

export interface SugestaoHipotese {
  texto: string;
  categoria: (typeof CATEGORIAS_IA)[number];
  origem: string;
  experimento: string;
  criterio: string;
}

/** Quadro de Hipóteses: sugere hipóteses testáveis a partir do que o projeto já tem escrito. */
export async function sugerirHipoteses(nomeProjeto: string, contexto: string, existentes: string[]): Promise<SugestaoHipotese[]> {
  try {
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        hipoteses: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              texto: { type: Type.STRING },
              categoria: { type: Type.STRING, enum: [...CATEGORIAS_IA] },
              origem: { type: Type.STRING },
              experimento: { type: Type.STRING },
              criterio: { type: Type.STRING },
            },
            required: ['texto', 'categoria', 'experimento', 'criterio'],
          },
        },
      },
      required: ['hipoteses'],
    };
    const r = await generateJson('sugerirHipoteses', promptSugerirHipoteses(nomeProjeto, contexto, existentes), schema);
    const lista = Array.isArray(r?.hipoteses) ? r.hipoteses : [];
    return lista
      .filter((h: any) => typeof h?.texto === 'string' && h.texto.trim())
      .slice(0, 5)
      .map((h: any) => ({
        texto: String(h.texto).trim().slice(0, 300),
        categoria: (CATEGORIAS_IA as readonly string[]).includes(h.categoria) ? h.categoria : 'problema',
        origem: typeof h.origem === 'string' ? h.origem.trim().slice(0, 120) : '',
        experimento: typeof h.experimento === 'string' ? h.experimento.trim().slice(0, 400) : '',
        criterio: typeof h.criterio === 'string' ? h.criterio.trim().slice(0, 300) : '',
      }));
  } catch (err) {
    logger.error({ op: 'sugerirHipoteses', reason: (err as Error)?.message?.slice(0, 200) }, 'ia: falhou');
    throw err;
  }
}

/** Roteiro de entrevista de descoberta para uma hipótese. */
export async function roteiroEntrevista(hipotese: string, experimento: string): Promise<{ perguntas: string[]; evitar: string[]; sinais: string[] }> {
  try {
    const lista = { type: Type.ARRAY, items: { type: Type.STRING } };
    const schema: Schema = {
      type: Type.OBJECT,
      properties: { perguntas: lista, evitar: lista, sinais: lista },
      required: ['perguntas', 'evitar', 'sinais'],
    };
    const r = await generateJson('roteiroEntrevista', promptRoteiro(hipotese, experimento), schema);
    const perguntas = textos(r?.perguntas, 10);
    if (!perguntas.length) throw new LlmInvalidOutputError('Sem perguntas');
    return { perguntas, evitar: textos(r?.evitar, 5), sinais: textos(r?.sinais, 5) };
  } catch (err) {
    logger.error({ op: 'roteiroEntrevista', reason: (err as Error)?.message?.slice(0, 200) }, 'ia: falhou');
    throw err;
  }
}

/** Organiza as evidências registradas em a favor, contra e lacunas. Não decide o status. */
export async function resumirEvidencias(
  hipotese: string,
  criterio: string,
  evidencias: { tipo: string; resumo: string }[],
): Promise<{ aFavor: string[]; contra: string[]; lacunas: string[]; leitura: string }> {
  try {
    const lista = { type: Type.ARRAY, items: { type: Type.STRING } };
    const schema: Schema = {
      type: Type.OBJECT,
      properties: { aFavor: lista, contra: lista, lacunas: lista, leitura: { type: Type.STRING } },
      required: ['aFavor', 'contra', 'lacunas', 'leitura'],
    };
    const r = await generateJson('resumirEvidencias', promptResumirEvidencias(hipotese, criterio, evidencias), schema);
    return {
      aFavor: textos(r?.aFavor, 4),
      contra: textos(r?.contra, 4),
      lacunas: textos(r?.lacunas, 3),
      leitura: typeof r?.leitura === 'string' ? r.leitura.trim().slice(0, 400) : '',
    };
  } catch (err) {
    logger.error({ op: 'resumirEvidencias', reason: (err as Error)?.message?.slice(0, 200) }, 'ia: falhou');
    throw err;
  }
}


const lista = { type: Type.ARRAY, items: { type: Type.STRING } };

async function comLog<T>(op: string, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    logger.error({ op, reason: (err as Error)?.message?.slice(0, 200) }, 'ia: falhou');
    throw err;
  }
}

/** Uma estratégia por cruzamento da FOFA, na mesma ordem. */
export function estrategiasFofa(nomeProjeto: string, pares: ParFofa[]): Promise<string[]> {
  return comLog('estrategiasFofa', async () => {
    const schema: Schema = { type: Type.OBJECT, properties: { estrategias: lista }, required: ['estrategias'] };
    const r = await generateJson('estrategiasFofa', promptEstrategiasFofa(nomeProjeto, pares), schema);
    const out = textos(r?.estrategias, pares.length);
    if (out.length !== pares.length) throw new LlmInvalidOutputError('número de estratégias diferente do de cruzamentos');
    return out.map((t) => t.slice(0, 400));
  });
}

/** Confere o briefing da Síntese do negócio contra os módulos. Não redige: só aponta incoerências e lacunas. */
export function conferirCoerencia(nomeProjeto: string, briefing: string, contexto: string): Promise<{ incoerencias: string[]; lacunas: string[] }> {
  return comLog('conferirCoerencia', async () => {
    const schema: Schema = {
      type: Type.OBJECT,
      properties: { incoerencias: lista, lacunas: lista },
      required: ['incoerencias', 'lacunas'],
    };
    const r = await generateJson('conferirCoerencia', promptCoerencia(nomeProjeto, briefing, contexto), schema);
    if (!r || typeof r !== 'object') throw new LlmInvalidOutputError('resposta vazia');
    return { incoerencias: textos(r?.incoerencias, 3), lacunas: textos(r?.lacunas, 3) };
  });
}

export function rascunhoSumario(nomeProjeto: string, contexto: string): Promise<string> {
  return comLog('rascunhoSumario', async () => {
    const schema: Schema = { type: Type.OBJECT, properties: { sumario: { type: Type.STRING } }, required: ['sumario'] };
    const r = await generateJson('rascunhoSumario', promptSumario(nomeProjeto, contexto), schema);
    const sumario = typeof r?.sumario === 'string' ? r.sumario.trim().slice(0, 2000) : '';
    if (!sumario) throw new LlmInvalidOutputError('sumário vazio');
    return sumario;
  });
}

export function sugerirRiscos(nomeProjeto: string, contexto: string, existentes: string[]): Promise<{ risco: string; motivo: string }[]> {
  return comLog('sugerirRiscos', async () => {
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        riscos: {
          type: Type.ARRAY,
          items: { type: Type.OBJECT, properties: { risco: { type: Type.STRING }, motivo: { type: Type.STRING } }, required: ['risco', 'motivo'] },
        },
      },
      required: ['riscos'],
    };
    const r = await generateJson('sugerirRiscos', promptRiscos(nomeProjeto, contexto, existentes), schema);
    const itens = Array.isArray(r?.riscos) ? r.riscos : [];
    return itens
      .filter((x: any) => typeof x?.risco === 'string' && x.risco.trim())
      .slice(0, 5)
      .map((x: any) => ({ risco: String(x.risco).trim().slice(0, 200), motivo: typeof x.motivo === 'string' ? x.motivo.trim().slice(0, 300) : '' }));
  });
}
