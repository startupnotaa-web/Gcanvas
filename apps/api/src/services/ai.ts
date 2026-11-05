import { GoogleGenAI, Type, Schema } from '@google/genai';

if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY não configurada em apps/api/.env');
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const model = 'gemini-3.5-flash';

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

    const prompt = `Você é um mentor de negócios experiente, porém acessível e direto. Analise os dados deste projeto (G-Canvas) e crie um diagnóstico honesto, prático e sem jargões corporativos complicados. Retorne estritamente no formato JSON estruturado solicitado. Não use blocos de código markdown se não for pedido, siga o response schema.
    
Dados do Projeto:
${JSON.stringify(projectData, null, 2)}
`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: schema,
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (err) {
    console.error('[AI ERROR] runDiagnostics:', err);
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

    const prompt = `Você é um mentor especialista em encontrar o "Product-Market Fit" (quando o produto encaixa perfeitamente no que o cliente precisa). Avalie os resultados abaixo e os dados do projeto usando uma linguagem simples e direta.
O teste de Sean Ellis indica que se mais de 40% dos clientes ficariam "muito desapontados" sem o produto, você encontrou o encaixe.
Retorne JSON estrito.
    
Métricas PMF:
${JSON.stringify(pmfMetrics, null, 2)}

Contexto do Projeto:
${JSON.stringify(projectData, null, 2)}
`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: schema,
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (err) {
    console.error('[AI ERROR] evaluatePmf:', err);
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

    const prompt = `Você é um mentor especialista em ajudar fundadores a contarem suas histórias. Crie uma apresentação (pitch deck) no formato '${formatId}' com base nos dados do projeto. Use linguagem clara, cativante e sem jargões desnecessários.
Retorne um JSON estruturado seguindo o esquema fornecido.

Dados do Projeto:
${JSON.stringify(projectData, null, 2)}
`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: schema,
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (err) {
    console.error('[AI ERROR] generatePitch:', err);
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

    const prompt = `Você é um pesquisador de mercado pragmático e direto ao ponto. Analise o setor "${setor}" e o mercado-alvo "${mercadoAlvo}" cruzando com os dados do projeto.
Faça buscas reais para trazer o tamanho real do mercado (Total, Endereçável e Acessível), cite fontes reais e liste os principais concorrentes com clareza. Evite jargões complexos sempre que possível.
Retorne SOMENTE o JSON estruturado seguindo rigorosamente o esquema fornecido.

Dados do Projeto:
${JSON.stringify(projectData, null, 2)}
`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: schema,
        tools: [{ googleSearch: {} }],
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (err) {
    console.error('[AI ERROR] runMarketResearch:', err);
    throw err;
  }
}
