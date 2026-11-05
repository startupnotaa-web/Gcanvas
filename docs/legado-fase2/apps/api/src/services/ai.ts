import { GoogleGenAI } from '@google/genai';
import { MENTOR_PROMPTS } from '../prompts/mentor';
import { FIELD_SUGGEST_PROMPT } from '../prompts/suggest';
import { DIAGNOSTIC_PROMPT } from '../prompts/diagnostics';
import { DiagnosticResult, FieldSuggestResponse, MentorModo } from '@gcanvas/shared';

const apiKey = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper para timeout genérico
async function withTimeout<T>(promise: Promise<T>, ms: number, errorMsg: string): Promise<T> {
  let timeoutId: NodeJS.Timeout;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(errorMsg)), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeoutId));
}

export interface StreamMentorChatParams {
  modo: MentorModo;
  mensagem: string;
  history: Array<{ role: 'user' | 'model'; content: string }>;
  projectContext?: string;
  onToken: (token: string) => void;
  onSources?: (sources: Array<{ title: string; url: string }>) => void;
}

export const aiService = {
  /**
   * Chat do Mentor Socrático com streaming SSE
   */
  async streamMentorChat(params: StreamMentorChatParams): Promise<string> {
    try {
      const modelName = 'gemini-2.5-flash';
      const systemInstruction = MENTOR_PROMPTS[params.modo];

      const formattedHistory = params.history.map(h => ({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.content }]
      }));

      const contextMessage = params.projectContext
        ? `[CONTEXTO ATUAL DO PROJETO DA STARTUP]:\n${params.projectContext}\n\n`
        : '';

      const userContent = `${contextMessage}[MENSAGEM DO FUNDADOR]: ${params.mensagem}`;

      const config: any = {
        systemInstruction,
      };

      if (params.modo === 'pesquisa') {
        config.tools = [{ googleSearch: {} }];
      }

      const chat = ai.chats.create({
        model: modelName,
        config,
        history: formattedHistory,
      });

      const resultStream = await withTimeout(
        chat.sendMessageStream({ message: userContent }),
        30000,
        'Tempo limite de resposta do Mentor excedido (30s)'
      );

      let fullResponse = '';

      for await (const chunk of resultStream) {
        if (chunk.text) {
          fullResponse += chunk.text;
          params.onToken(chunk.text);
        }

        // Extrai fontes de pesquisa caso existam
        if (params.modo === 'pesquisa' && params.onSources) {
          const groundingMetadata = (chunk as any).candidates?.[0]?.groundingMetadata;
          if (groundingMetadata?.groundingChunks) {
            const sources = groundingMetadata.groundingChunks
              .map((c: any) => ({
                title: c.web?.title || c.web?.uri || 'Fonte de pesquisa',
                url: c.web?.uri || ''
              }))
              .filter((s: any) => s.url);

            if (sources.length > 0) {
              params.onSources(sources);
            }
          }
        }
      }

      return fullResponse;
    } catch (error: any) {
      throw new Error(error.message || 'Erro ao comunicar com o Mentor IA');
    }
  },

  /**
   * Sugestão por campo (◈ IA)
   */
  async suggestField(params: {
    modulo: string;
    campo: string;
    label?: string;
    valorAtual?: string;
    projectContext?: string;
  }): Promise<FieldSuggestResponse> {
    try {
      const prompt = `
${FIELD_SUGGEST_PROMPT}

Módulo: ${params.modulo}
Campo: ${params.campo} (Rótulo: "${params.label || params.campo}")
Valor Atual Preenchido: "${params.valorAtual || '(vazio)'}"

Contexto dos Outros Módulos do Projeto:
${params.projectContext || '(Nenhum outro módulo preenchido)'}
`;

      const response = await withTimeout(
        ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        }),
        30000,
        'Tempo limite de sugestão excedido (30s)'
      );

      const text = response.text || '';
      
      // Tenta identificar se citou algum framework conhecido no texto
      let frameworkIdentificado = 'Value Proposition Design';
      if (text.includes('Golden Circle')) frameworkIdentificado = 'Golden Circle';
      else if (text.includes('Mom Test')) frameworkIdentificado = 'Mom Test';
      else if (text.includes('Jobs to be Done') || text.includes('JTBD')) frameworkIdentificado = 'Jobs to be Done';
      else if (text.includes('Lean Startup')) frameworkIdentificado = 'Lean Startup';
      else if (text.includes('Blue Ocean')) frameworkIdentificado = 'Blue Ocean';

      return {
        sugestao: text.trim(),
        framework: frameworkIdentificado,
        cached: false,
      };
    } catch (error: any) {
      throw new Error(error.message || 'Erro ao gerar sugestão de IA para o campo');
    }
  },

  /**
   * Diagnóstico Estratégico do Projeto (gemini-2.5-pro com JSON estrito)
   */
  async diagnoseProject(params: {
    projectContext: string;
  }): Promise<{ result: DiagnosticResult; tokensUsed: number }> {
    try {
      const prompt = `
${DIAGNOSTIC_PROMPT}

DADOS DO PROJETO E SEUS MÓDULOS PREENCHIDOS:
${params.projectContext}
`;

      const executeDiagnosisCall = async () => {
        return withTimeout(
          ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
            }
          }),
          60000,
          'Tempo limite para geração do diagnóstico excedido (60s)'
        );
      };

      let response = await executeDiagnosisCall();
      let rawText = response.text || '';

      const tokensUsed = (response as any).usageMetadata?.totalTokenCount || 0;

      const parseJSON = (str: string): DiagnosticResult | null => {
        try {
          const cleaned = str.replace(/```json/g, '').replace(/```/g, '').trim();
          return JSON.parse(cleaned);
        } catch {
          return null;
        }
      };

      let parsed = parseJSON(rawText);

      // Tentativa única de reparo caso o JSON venha malformatado
      if (!parsed) {
        const repairPrompt = `Corrija e responda EXCLUSIVAMENTE com o JSON válido para o seguinte diagnóstico:\n${rawText}`;
        const repairResponse = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: repairPrompt,
          config: { responseMimeType: 'application/json' }
        });
        parsed = parseJSON(repairResponse.text || '');
      }

      if (!parsed || typeof parsed.score !== 'number' || !Array.isArray(parsed.gaps)) {
        throw new Error('Falha ao estruturar a resposta do diagnóstico em JSON válido');
      }

      return { result: parsed, tokensUsed };
    } catch (error: any) {
      throw new Error(error.message || 'Erro ao gerar diagnóstico estratégico');
    }
  }
};
