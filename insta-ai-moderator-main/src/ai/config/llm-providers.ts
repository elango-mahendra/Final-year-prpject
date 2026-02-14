/**
 * Multi-LLM Provider Configuration
 * Supports multiple AI models for content moderation with fallback mechanisms
 */

export interface LLMProvider {
  name: string;
  model: string;
  endpoint: string;
  priority: number;
  capabilities: string[];
  maxTokens: number;
  temperature: number;
}

export const LLM_PROVIDERS: Record<string, LLMProvider> = {
  GEMINI_FLASH: {
    name: "Google Gemini",
    model: "google/gemini-2.5-flash",
    endpoint: "https://ai.gateway.lovable.dev/v1/chat/completions",
    priority: 1,
    capabilities: ["text", "vision", "moderation", "sentiment"],
    maxTokens: 8192,
    temperature: 0.3,
  },
  GEMINI_PRO: {
    name: "Google Gemini Pro",
    model: "google/gemini-2.0-pro",
    endpoint: "https://ai.gateway.lovable.dev/v1/chat/completions",
    priority: 2,
    capabilities: ["text", "vision", "advanced-reasoning", "moderation"],
    maxTokens: 32768,
    temperature: 0.2,
  },
  CLAUDE_SONNET: {
    name: "Anthropic Claude",
    model: "anthropic/claude-3.5-sonnet",
    endpoint: "https://ai.gateway.lovable.dev/v1/chat/completions",
    priority: 3,
    capabilities: ["text", "vision", "safety", "nuanced-moderation"],
    maxTokens: 8192,
    temperature: 0.3,
  },
  GPT4_TURBO: {
    name: "OpenAI GPT-4 Turbo",
    model: "openai/gpt-4-turbo",
    endpoint: "https://ai.gateway.lovable.dev/v1/chat/completions",
    priority: 4,
    capabilities: ["text", "vision", "moderation"],
    maxTokens: 4096,
    temperature: 0.3,
  },
  LLAMA_VISION: {
    name: "Meta Llama Vision",
    model: "meta/llama-3.2-90b-vision",
    endpoint: "https://ai.gateway.lovable.dev/v1/chat/completions",
    priority: 5,
    capabilities: ["vision", "ocr", "image-analysis"],
    maxTokens: 8192,
    temperature: 0.2,
  },
};

export const MODERATION_CONFIG = {
  enableMultiModelConsensus: true,
  consensusThreshold: 0.7,
  fallbackEnabled: true,
  maxRetries: 3,
  timeoutMs: 10000,
};
