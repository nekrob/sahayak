
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function simplifyTaskDescription(description: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Simplify this task description for a low-literate worker. Use plain language and estimate time if possible. Max 10 words. Description: "${description}"`,
      config: {
        systemInstruction: "You are a helpful assistant simplifying tasks for manual laborers. Keep it very short, punchy, and clear.",
        temperature: 0.2
      }
    });
    return response.text?.trim() || description;
  } catch (error) {
    console.error("Gemini failed to simplify description:", error);
    return description;
  }
}
