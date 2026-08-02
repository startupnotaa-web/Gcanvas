import { GoogleGenAI } from '@google/genai'
import 'dotenv/config'

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

async function test() {
  const res = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: 'Responda apenas: {"ok": true}',
  })
  console.log(res.text)
}

test().catch(console.error)
