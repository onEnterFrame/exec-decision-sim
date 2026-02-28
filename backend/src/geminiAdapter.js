import { GoogleGenAI, Modality } from '@google/genai'

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null

export async function generateSceneImage(prompt) {
  if (!ai) {
    console.warn('GEMINI_API_KEY not set, skipping image generation')
    return null
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: prompt,
      config: {
        responseModalities: [Modality.TEXT, Modality.IMAGE]
      }
    })

    const parts = response.candidates[0].content.parts
    for (const part of parts) {
      if (part.inlineData) {
        return part.inlineData.data
      }
    }

    return null
  } catch (error) {
    console.error('Gemini image generation error:', error)
    return null
  }
}
