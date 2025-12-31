import {
  GoogleGenerativeAI,
  HarmCategory,
  HarmBlockThreshold,
} from "@google/generative-ai";

const isOfflineMode = import.meta.env.VITE_OFFLINE_MODE === "true";
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

// Only initialize the client when not offline and key is present
const genAI = !isOfflineMode && apiKey ? new GoogleGenerativeAI(apiKey) : null;

export const aiStatusMessage = !apiKey && !isOfflineMode
  ? "Gemini API key missing. Set VITE_GEMINI_API_KEY or enable VITE_OFFLINE_MODE=true."
  : isOfflineMode
    ? "Offline mode is enabled; AI calls are skipped."
    : "AI ready.";

export const isAIEnabled = Boolean(genAI) && !isOfflineMode;

// 1. Flash Model: Fast, Low Latency (Best for Chat, Interviews, Quick Feedback)
const modelFlash = genAI?.getGenerativeModel({
  model: "gemini-1.5-flash",
});

// 2. Pro Model: High Reasoning, High Accuracy (Best for Resume Analysis, Career Planning)
const modelPro = genAI?.getGenerativeModel({
  model: "gemini-1.5-pro",
});

const generationConfig = {
  temperature: 0.7,
  topP: 0.95,
  topK: 64,
  maxOutputTokens: 8192,
  responseMimeType: "application/json",
};

const safetySettings = [
  {
    category: HarmCategory.HARM_CATEGORY_HARASSMENT,
    threshold: HarmBlockThreshold.BLOCK_NONE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    threshold: HarmBlockThreshold.BLOCK_NONE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
    threshold: HarmBlockThreshold.BLOCK_NONE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
    threshold: HarmBlockThreshold.BLOCK_NONE,
  },
];

export const cleanJSON = (text: string) => {
  return text.replace(/```json/g, "").replace(/```/g, "").trim();
};

interface AIRequestOptions {
  modelType?: 'flash' | 'pro';
  retries?: number;
}

export const generateAIResponse = async (prompt: string, options: AIRequestOptions = {}) => {
  const { modelType = 'flash', retries = 3 } = options;
  if (!isAIEnabled) {
    throw new Error(aiStatusMessage);
  }

  const selectedModel = modelType === 'pro' ? modelPro : modelFlash;
  if (!selectedModel) {
    throw new Error(aiStatusMessage);
  }

  for (let i = 0; i < retries; i++) {
    try {
      const chatSession = selectedModel.startChat({
        generationConfig,
        safetySettings,
      });

      const result = await chatSession.sendMessage(prompt);
      return result.response.text();
    } catch (error) {
      console.error(`AI Attempt ${i + 1} failed (${modelType}):`, error);
      if (i === retries - 1) throw error;
      await new Promise(r => setTimeout(r, 1000 * (i + 1))); // Exponential backoff
    }
  }
  throw new Error("AI Generation failed after retries");
};

// Export legacy model for backward compatibility if needed, but prefer generateAIResponse
export const model = modelFlash;