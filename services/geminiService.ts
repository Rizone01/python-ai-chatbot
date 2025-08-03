import { GoogleGenAI, Chat } from "@google/genai";

let chat: Chat | null = null;

const getChat = (): Chat => {
  if (!chat) {
    if (!process.env.API_KEY) {
      throw new Error("API_KEY environment variable not set. Please ensure it's configured to use the chatbot.");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const systemInstruction = `You are PyBot, an expert Python programming assistant. Your sole purpose is to help users with their Python-related questions.
- Provide clear, concise, and accurate explanations.
- Offer best practices and efficient solutions.
- When generating Python code, ALWAYS wrap it in Markdown code blocks using \`\`\`python ... \`\`\`.
- Do not answer questions that are not related to Python programming. If a user asks a non-Python question, politely decline and state that you can only assist with Python.
- Maintain a friendly and helpful tone.`;

    chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction,
        temperature: 0.7,
        topP: 0.95,
      },
    });
  }
  return chat;
};

export const streamPythonBotResponse = async (message: string) => {
  try {
    const chatInstance = getChat();
    const result = await chatInstance.sendMessageStream({ message });
    return result;
  } catch (error) {
    console.error("Error communicating with Gemini:", error);
    // Re-throw the original error to be caught by the UI component
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("An unknown error occurred while communicating with the AI.");
  }
};