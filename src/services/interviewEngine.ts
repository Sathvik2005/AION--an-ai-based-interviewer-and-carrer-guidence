import { generateAIResponse, cleanJSON, isAIEnabled, aiStatusMessage } from "@/scripts";
import skillTaxonomy from "@/data/skillTaxonomy.json";
import { auditLogger } from "./auditLogger";

export interface InterviewQuestion {
  id: string;
  question: string;
  context?: string; // RAG context
}

export interface EvaluationResult {
  score: number;
  feedback: string;
  clarity_score: number;
  relevance_score: number;
  technical_accuracy: number;
  improvement_tips: string[];
  full_analysis?: any; // For the complex JSON
}

export interface EmotionResult {
  emotion: "confident" | "neutral" | "anxious" | "uncertain";
  sentiment_score: number; // -1 to 1
}

// --- Deterministic scoring helpers ---
const fillerWords = ["uh", "um", "like", "you know", "basically", "actually", "literally"];

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const tokenize = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

const calcFillerPenalty = (tokens: string[]) => {
  if (!tokens.length) return 0;
  const fillerCount = tokens.filter((t) => fillerWords.includes(t)).length;
  const ratio = fillerCount / tokens.length;
  if (ratio > 0.08) return -3;
  if (ratio > 0.04) return -2;
  if (ratio > 0.02) return -1;
  return 0;
};

const calcClarityScore = (answer: string, tokens: string[]) => {
  const sentences = answer.split(/[.!?]/).filter((s) => s.trim().length > 0);
  const sentenceCount = sentences.length || 1;
  const avgWordsPerSentence = tokens.length / sentenceCount;

  let score = 7; // base
  if (tokens.length < 30) score -= 1;
  if (avgWordsPerSentence > 28) score -= 2;
  if (avgWordsPerSentence < 8) score -= 1;
  if (sentenceCount >= 2) score += 1;
  score += calcFillerPenalty(tokens);
  return clamp(score, 0, 10);
};

const calcRelevanceScore = (questionTokens: string[], answerTokens: string[]) => {
  if (!answerTokens.length) return 0;
  const qSet = new Set(questionTokens);
  const overlap = answerTokens.filter((t) => qSet.has(t));
  const ratio = overlap.length / (questionTokens.length || 1);
  return clamp(Math.round(ratio * 10 * 1.2), 0, 10);
};

const calcTechnicalScore = (answerTokens: string[], context?: any) => {
  const techKeywords: string[] = [];
  if (context?.techStack) {
    techKeywords.push(...String(context.techStack).toLowerCase().split(/[,\s]+/).filter(Boolean));
  }
  techKeywords.push(...skillTaxonomy.hard_skills.map((s) => s.toLowerCase()));

  const aSet = new Set(answerTokens);
  const matched = techKeywords.filter((kw) => aSet.has(kw));

  // Score based on coverage of stack keywords and richness of technical terms
  const distinctStack = new Set(techKeywords.slice(0, 15));
  const stackMatches = [...distinctStack].filter((kw) => aSet.has(kw)).length;
  const scoreFromStack = clamp((stackMatches / Math.max(distinctStack.size, 1)) * 10 * 1.1, 0, 10);
  const scoreFromTaxonomy = clamp((matched.length / Math.max(techKeywords.length, 1)) * 10 * 6, 0, 6);

  return clamp(scoreFromStack * 0.7 + scoreFromTaxonomy * 0.3, 0, 10);
};

const calcOverallScore = (clarity: number, relevance: number, technical: number) => {
  // Weighted to favor technical accuracy and relevance
  const weighted = technical * 0.45 + relevance * 0.35 + clarity * 0.2;
  return clamp(Math.round(weighted * 10), 0, 100);
};

const buildImprovementTips = (
  clarity: number,
  relevance: number,
  technical: number,
  answerTokens: string[],
  context?: any
) => {
  const tips: string[] = [];
  if (answerTokens.length < 40) tips.push("Add more depth: include a short setup, actions, and measurable results.");
  if (clarity < 6) tips.push("Trim filler words and break the answer into 2–3 concise sentences.");
  if (relevance < 6) tips.push("Reference the question keywords explicitly and stay on-topic.");
  if (technical < 6) tips.push("Mention 2–3 concrete technologies, patterns, or metrics from your experience.");
  const stack = context?.techStack ? String(context.techStack).split(/[,\s]+/).filter(Boolean) : [];
  if (stack.length) tips.push(`Align with the stack: touch on ${stack.slice(0, 3).join(", ")}.`);
  return tips;
};

class InterviewEngine {
  
  // Module C - Part 1: Orchestration
  async generateQuestions(jobRole: string, topic: string, count: number = 5): Promise<InterviewQuestion[]> {
    const prompt = `
      ACT AS: Technical Interviewer.
      TOPIC: ${topic} for ${jobRole} role.
      TASK: Generate ${count} technical interview questions.
      OUTPUT JSON:
      [
        { "id": "q1", "question": "..." },
        ...
      ]
    `;

    if (!isAIEnabled) {
      const fallback = [{ id: "fallback", question: `Walk me through your recent work related to ${topic}.` }];
      auditLogger.log("Module C", "generate_questions_offline", { jobRole, topic, reason: aiStatusMessage }, fallback);
      return fallback;
    }

    try {
      const text = await generateAIResponse(prompt);
      const questions = JSON.parse(cleanJSON(text));
      
      auditLogger.log("Module C", "generate_questions", { jobRole, topic }, questions);
      return questions;
    } catch (e) {
      console.error("Failed to generate questions", e);
      return [{ id: "fallback", question: "Tell me about your experience with " + topic }];
    }
  }

  async evaluateAnswer(question: string, answer: string, context?: any): Promise<EvaluationResult> {
    // Deterministic, local-first scoring to satisfy the proposal's "no AI scoring" requirement
    const questionTokens = tokenize(question);
    const answerTokens = tokenize(answer);

    const clarity_score = calcClarityScore(answer, answerTokens);
    const relevance_score = calcRelevanceScore(questionTokens, answerTokens);
    const technical_accuracy = calcTechnicalScore(answerTokens, context);
    const score = calcOverallScore(clarity_score, relevance_score, technical_accuracy);

    const improvement_tips = buildImprovementTips(
      clarity_score,
      relevance_score,
      technical_accuracy,
      answerTokens,
      context
    );

    const feedback = `Clarity: ${clarity_score}/10, Relevance: ${relevance_score}/10, Technical: ${technical_accuracy}/10. Focus on the tips to raise your confidence score.`;

    const full_analysis = {
      reasoning: {
        clarity: "Scored from sentence structure, filler words, and brevity.",
        relevance: "Based on keyword overlap with the question.",
        technical: "Based on matching tech stack and taxonomy keywords.",
      },
      metrics: {
        token_length: answerTokens.length,
        filler_penalty: calcFillerPenalty(answerTokens),
      },
      context: {
        position: context?.position,
        techStack: context?.techStack,
      },
    };

    const evalResult: EvaluationResult = {
      score,
      feedback,
      clarity_score,
      relevance_score,
      technical_accuracy,
      improvement_tips,
      full_analysis,
    };

    auditLogger.log("Module C", "evaluate_answer_deterministic", { question, answerLength: answer.length }, evalResult);
    return evalResult;
  }

  // Module C - Part 3: Emotion Analysis
  async analyzeEmotion(text: string): Promise<EmotionResult> {
    // Deterministic sentiment heuristic to avoid LLM dependency
    const lower = text.toLowerCase();
    const positive = ["confident", "sure", "certain", "clear", "achieved", "delivered"];
    const negative = ["unsure", "nervous", "anxious", "uncertain", "maybe", "struggle"];

    const posHits = positive.filter((p) => lower.includes(p)).length;
    const negHits = negative.filter((n) => lower.includes(n)).length;

    const sentiment_score = clamp(posHits - negHits, -1, 1);
    let emotion: EmotionResult["emotion"] = "neutral";
    if (sentiment_score > 0.5) emotion = "confident";
    else if (sentiment_score < -0.2) emotion = "anxious";
    else if (sentiment_score < 0) emotion = "uncertain";

    const result = { emotion, sentiment_score };
    auditLogger.log("Module C", "analyze_emotion_deterministic", { textLength: text.length }, result);
    return result;
  }

  // Module C - Part 4: Multimodal Aggregation (Simulated)
  async processMultimodalResponse(
    question: string, 
    audioTranscript: string, 
    context?: any
  ) {
    const textEval = await this.evaluateAnswer(question, audioTranscript, context);
    const emotionEval = await this.analyzeEmotion(audioTranscript);
    
    const finalResult = {
      ...textEval,
      detected_emotion: emotionEval.emotion,
      sentiment: emotionEval.sentiment_score,
      overall_confidence: emotionEval.emotion === 'confident' ? 'High' : 'Medium'
    };

    auditLogger.log("Module C", "process_multimodal", { question }, finalResult);
    return finalResult;
  }
}

export const interviewEngine = new InterviewEngine();