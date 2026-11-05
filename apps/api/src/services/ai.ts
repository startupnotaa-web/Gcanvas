import { GoogleGenAI, Type, Schema } from '@google/genai';
import { logger } from '../lib/logger';
import { withFallback, LlmInvalidOutputError } from '../lib/llm';
import { montarPrompt, type PedidoAprofundar } from '../lib/aprofundar';
import { montarPromptMentor, type PedidoMentor } from '../lib/mentor';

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

export async function generatePitch(projectData: any, formatId: string) {
  try {
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.INTEGER, description: "Nota geral de 0 a 100" },
        dimensoes: {
          type: Type.OBJECT,
          properties: {
            clareza: { type: Type.INTEGER },
            mercado: { type: Type.INTEGER },
            tracao: { type: Type.INTEGER },
            defensabilidade: { type: Type.INTEGER },
            time: { type: Type.INTEGER }
          },
          required: ["clareza", "mercado", "tracao", "defensabilidade", "time"]
        },
        elevatorPitch: { type: Type.STRING },
        slidesGap: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Críticas sobre informações faltando (max 3)" },
        slides: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              numero: { type: Type.INTEGER },
              titulo: { type: Type.STRING },
              bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
              notas: { type: Type.STRING, description: "Notas para o apresentador" },
              critica: { type: Type.STRING, description: "Crítica construtiva do IA sobre o slide" }
            },
            required: ["numero", "titulo", "bullets", "notas"]
          }
        }
      },
      required: ["score", "dimensoes", "elevatorPitch", "slidesGap", "slides"]
    };

    const prompt = `Você é um especialista em Pitch Deck para startups. Crie um pitch deck no formato '${formatId}' baseado nos dados do projeto abaixo. 
Retorne um JSON estruturado seguindo o esquema fornecido.

Dados do Projeto:
${JSON.stringify(projectData, null, 2)}
`;

    return await generateJson('generatePitch', prompt, schema);
  } catch (err) {
    logger.error({ op: 'generatePitch', reason: (err as Error)?.message?.slice(0, 200) }, 'ia: falhou');
    throw err;
  }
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
