import { GoogleGenAI } from '@google/genai';

async function run() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const models = ['gemini-flash-latest', 'gemini-3.5-flash', 'gemini-3.6-flash'];
  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: 'Hello',
      });
      console.log(`Success ${model}:`, response.text);
    } catch (err: any) {
      console.error(`Error ${model}:`, err.message || err);
    }
  }
}
run();
