/**
 * Fallback Handler
 * Manages graceful degradation when primary models fail
 */

import { LLM_PROVIDERS } from '../config/llm-providers';

export interface FallbackStrategy {
  primaryModel: string;
  fallbackChain: string[];
  maxRetries: number;
  timeoutMs: number;
}

export class FallbackHandler {
  private strategies: Map<string, FallbackStrategy> = new Map();

  constructor() {
    this.initializeStrategies();
  }

  private initializeStrategies(): void {
    // Text moderation fallback chain
    this.strategies.set('text-moderation', {
      primaryModel: LLM_PROVIDERS.GEMINI_FLASH.model,
      fallbackChain: [
        LLM_PROVIDERS.CLAUDE_SONNET.model,
        LLM_PROVIDERS.GPT4_TURBO.model,
        LLM_PROVIDERS.GEMINI_PRO.model,
      ],
      maxRetries: 3,
      timeoutMs: 10000,
    });

    // Vision moderation fallback chain
    this.strategies.set('vision-moderation', {
      primaryModel: LLM_PROVIDERS.GEMINI_PRO.model,
      fallbackChain: [
        LLM_PROVIDERS.CLAUDE_SONNET.model,
        LLM_PROVIDERS.LLAMA_VISION.model,
      ],
      maxRetries: 2,
      timeoutMs: 15000,
    });

    // Sentiment analysis fallback chain
    this.strategies.set('sentiment-analysis', {
      primaryModel: LLM_PROVIDERS.CLAUDE_SONNET.model,
      fallbackChain: [
        LLM_PROVIDERS.GEMINI_FLASH.model,
        LLM_PROVIDERS.GPT4_TURBO.model,
      ],
      maxRetries: 2,
      timeoutMs: 8000,
    });
  }

  async executeWithFallback<T>(
    strategyName: string,
    operation: (modelName: string) => Promise<T>
  ): Promise<T> {
    const strategy = this.strategies.get(strategyName);
    if (!strategy) {
      throw new Error(`Unknown strategy: ${strategyName}`);
    }

    // Try primary model
    try {
      return await this.withTimeout(
        operation(strategy.primaryModel),
        strategy.timeoutMs
      );
    } catch (primaryError) {
      console.warn(`Primary model failed: ${strategy.primaryModel}`, primaryError);
    }

    // Try fallback chain
    for (const fallbackModel of strategy.fallbackChain) {
      try {
        return await this.withTimeout(
          operation(fallbackModel),
          strategy.timeoutMs
        );
      } catch (fallbackError) {
        console.warn(`Fallback model failed: ${fallbackModel}`, fallbackError);
        continue;
      }
    }

    throw new Error(`All models failed for strategy: ${strategyName}`);
  }

  private withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
    return Promise.race([
      promise,
      new Promise<T>((_, reject) =>
        setTimeout(() => reject(new Error('Operation timeout')), timeoutMs)
      ),
    ]);
  }

  getStrategy(name: string): FallbackStrategy | undefined {
    return this.strategies.get(name);
  }

  updateStrategy(name: string, strategy: FallbackStrategy): void {
    this.strategies.set(name, strategy);
  }
}
