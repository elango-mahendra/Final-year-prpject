/**
 * Type Definitions for Multi-LLM System
 */

export type ModelProvider = 
  | 'google/gemini-2.5-flash'
  | 'google/gemini-2.0-pro'
  | 'anthropic/claude-3.5-sonnet'
  | 'openai/gpt-4-turbo'
  | 'meta/llama-3.2-90b-vision';

export type ModerationCategory =
  | 'hate-speech'
  | 'bullying'
  | 'violence'
  | 'self-harm'
  | 'sexual-content'
  | 'profanity'
  | 'misinformation'
  | 'spam';

export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical';

export interface ModelCapability {
  text: boolean;
  vision: boolean;
  audio: boolean;
  multimodal: boolean;
  streaming: boolean;
}

export interface ModerationRequest {
  content: string | ArrayBuffer;
  contentType: 'text' | 'image' | 'video';
  userId?: string;
  context?: Record<string, any>;
  options?: ModerationOptions;
}

export interface ModerationOptions {
  useConsensus?: boolean;
  strictMode?: boolean;
  categories?: ModerationCategory[];
  language?: string;
  customRules?: CustomRule[];
}

export interface CustomRule {
  id: string;
  pattern: string | RegExp;
  severity: SeverityLevel;
  message: string;
}

export interface ModerationResult {
  isHarmful: boolean;
  confidence: number;
  severity: SeverityLevel;
  categories: ModerationCategory[];
  flaggedContent: FlaggedContent[];
  suggestedAction: 'allow' | 'review' | 'block';
  explanation: string;
  modelsUsed: ModelProvider[];
  processingTime: number;
  metadata: Record<string, any>;
}

export interface FlaggedContent {
  content: string;
  category: ModerationCategory;
  severity: SeverityLevel;
  reason: string;
  alternative?: string;
  position?: ContentPosition;
}

export interface ContentPosition {
  start: number;
  end: number;
  line?: number;
  column?: number;
}

export interface ModelResponse {
  modelName: ModelProvider;
  isHarmful: boolean;
  confidence: number;
  categories: ModerationCategory[];
  reasoning: string;
  processingTime: number;
}

export interface ConsensusResult {
  finalDecision: boolean;
  agreementScore: number;
  modelResponses: ModelResponse[];
  conflictingModels?: ModelProvider[];
}
