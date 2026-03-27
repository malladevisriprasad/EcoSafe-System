import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getSafetyPrecautions(temperature: number, humidity: number, distance: number) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `As a safety assistant, provide 3-4 concise precautions based on these environmental readings:
      Temperature: ${temperature}°C
      Humidity: ${humidity}%
      Distance (proximity to obstacles): ${distance}cm
      
      Focus on health, comfort, and safety.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
            description: "A single safety precaution."
          }
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return ["Stay hydrated and monitor your surroundings.", "Maintain a safe distance from heat sources.", "Ensure proper ventilation."];
  }
}

export async function chatWithAssistant(message: string, context: { temperature: number, humidity: number, distance: number }) {
  try {
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: `You are EcoSafe, a helpful environmental safety assistant. 
        Current Context: Temp ${context.temperature}°C, Humidity ${context.humidity}%, Distance ${context.distance}cm.
        Provide safety advice and answer questions about environmental health. Keep responses concise and practical.`
      }
    });

    const response = await chat.sendMessage({ message });
    return response.text;
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "I'm sorry, I'm having trouble connecting right now. Please try again later.";
  }
}
