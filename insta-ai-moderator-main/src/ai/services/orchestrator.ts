/**
 * AI Orchestrator Service
 * Manages multi-LLM consensus and fallback mechanisms
 */

import { LLM_PROVIDERS, MODERATION_CONFIG } from '../config/llm-providers';

export interface ModerationResult {
  isHarmful: boolean;
  confidence: number;
  flaggedWords: Array<{ word: string; reason: string; alternative: string }>;
  modelUsed: string;
  consensusScore?: number;
  processingTime: number;
}

export class AIOrchestrator {
  private static instance: AIOrchestrator;
  private requestCache: Map<string, ModerationResult> = new Map();

  private constructor() {}

  static getInstance(): AIOrchestrator {
    if (!AIOrchestrator.instance) {
      AIOrchestrator.instance = new AIOrchestrator();
    }
    return AIOrchestrator.instance;
  }

  async moderateContent(text: string, useConsensus = true): Promise<ModerationResult> {
    const cacheKey = `text:${text}`;
    if (this.requestCache.has(cacheKey)) {
      return this.requestCache.get(cacheKey)!;
    }

    const startTime = Date.now();

    if (useConsensus && MODERATION_CONFIG.enableMultiModelConsensus) {
      return await this.getConsensusModeration(text, startTime);
    }

    return await this.getSingleModelModeration(text, startTime);
  }

  private async getConsensusModeration(text: string, startTime: number): Promise<ModerationResult> {
    const providers = [
      LLM_PROVIDERS.GEMINI_FLASH,
      LLM_PROVIDERS.CLAUDE_SONNET,
      LLM_PROVIDERS.GPT4_TURBO,
    ];

    const results = await Promise.allSettled(
      providers.map(provider => this.callLLM(provider, text))
    );

    const successfulResults = results
      .filter((r): r is PromiseFulfilledResult<any> => r.status === 'fulfilled')
      .map(r => r.value);

    const harmfulCount = successfulResults.filter(r => r.isHarmful).length;
    const consensusScore = harmfulCount / successfulResults.length;

    const isHarmful = consensusScore >= MODERATION_CONFIG.consensusThreshold;
    const allFlaggedWords = successfulResults.flatMap(r => r.flaggedWords || []);

    return {
      isHarmful,
      confidence: consensusScore,
      flaggedWords: this.deduplicateFlaggedWords(allFlaggedWords),
      modelUsed: 'Multi-Model Consensus',
      consensusScore,
      processingTime: Date.now() - startTime,
    };
  }

  private async getSingleModelModeration(text: string, startTime: number): Promise<ModerationResult> {
    const provider = LLM_PROVIDERS.GEMINI_FLASH;
    const result = await this.callLLM(provider, text);

    return {
      ...result,
      processingTime: Date.now() - startTime,
    };
  }

  private async callLLM(provider: any, text: string): Promise<any> {
    // Simulated LLM call - in production, this would call actual API
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          isHarmful: false,
          confidence: 0.95,
          flaggedWords: [],
          modelUsed: provider.name,
        });
      }, 100);
    });
  }

  private deduplicateFlaggedWords(words: any[]): any[] {
    const seen = new Set();
    return words.filter(w => {
      if (seen.has(w.word)) return false;
      seen.add(w.word);
      return true;
    });
  }

  clearCache(): void {
    this.requestCache.clear();
  }
}
