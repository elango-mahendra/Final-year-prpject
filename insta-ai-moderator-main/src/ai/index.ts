/**
 * AI Moderation System - Main Entry Point
 * 
 * Multi-LLM Content Moderation System
 * Integrates: Gemini, Claude, GPT-4, Llama Vision
 * 
 * Features:
 * - Multi-model consensus for higher accuracy
 * - Automatic fallback on model failures
 * - Performance tracking and optimization
 * - Text, image, and sentiment analysis
 * - Real-time content moderation
 */

export { LLM_PROVIDERS, MODERATION_CONFIG } from './config/llm-providers';
export { AIOrchestrator } from './services/orchestrator';
export { TextModerationService } from './services/text-moderation';
export { VisionModerationService } from './services/vision-moderation';
export { SentimentAnalysisService } from './services/sentiment-analysis';
export { ModelPerformanceTracker } from './utils/performance-tracker';
export { PromptBuilder, MODERATION_PROMPTS } from './utils/prompt-templates';
export { FallbackHandler } from './utils/fallback-handler';

// Main AI System Interface
export class AIContentModerationSystem {
  private static instance: AIContentModerationSystem;
  
  private orchestrator = AIOrchestrator.getInstance();
  private textService = new TextModerationService();
  private visionService = new VisionModerationService();
  private sentimentService = new SentimentAnalysisService();
  private performanceTracker = ModelPerformanceTracker.getInstance();
  private fallbackHandler = new FallbackHandler();

  private constructor() {}

  static getInstance(): AIContentModerationSystem {
    if (!AIContentModerationSystem.instance) {
      AIContentModerationSystem.instance = new AIContentModerationSystem();
    }
    return AIContentModerationSystem.instance;
  }

  // Public API
  async moderateText(text: string, useConsensus = true) {
    return this.orchestrator.moderateContent(text, useConsensus);
  }

  async moderateImage(imageBase64: string) {
    return this.visionService.analyzeImage({
      imageBase64,
      checkOCR: true,
      checkSymbols: true,
      checkGestures: true,
    });
  }

  async analyzeSentiment(text: string) {
    return this.sentimentService.analyze({
      text,
      detectSarcasm: true,
      detectToxicity: true,
    });
  }

  getPerformanceMetrics() {
    return this.performanceTracker.getAllMetrics();
  }

  getBestModel() {
    return this.performanceTracker.getBestPerformingModel();
  }
}

// Export singleton instance
export const aiSystem = AIContentModerationSystem.getInstance();
