/**
 * Vision Moderation Service
 * Uses Gemini Pro Vision, Claude Vision, and Llama Vision for image analysis
 */

import { LLM_PROVIDERS } from '../config/llm-providers';

export interface ImageModerationRequest {
  imageBase64: string;
  checkOCR?: boolean;
  checkSymbols?: boolean;
  checkGestures?: boolean;
}

export interface ImageModerationResponse {
  isHarmful: boolean;
  detectedText?: string;
  harmfulElements: Array<{
    type: 'text' | 'symbol' | 'gesture' | 'content';
    description: string;
    severity: string;
    location?: { x: number; y: number; width: number; height: number };
  }>;
  confidence: number;
  modelsUsed: string[];
}

export class VisionModerationService {
  private primaryModel = LLM_PROVIDERS.GEMINI_PRO;
  private fallbackModels = [LLM_PROVIDERS.CLAUDE_SONNET, LLM_PROVIDERS.LLAMA_VISION];

  async analyzeImage(request: ImageModerationRequest): Promise<ImageModerationResponse> {
    const results = await Promise.allSettled([
      this.analyzeWithGemini(request),
      this.analyzeWithClaude(request),
      this.analyzeWithLlama(request),
    ]);

    return this.aggregateResults(results);
  }

  private async analyzeWithGemini(request: ImageModerationRequest): Promise<any> {
    const prompt = `Analyze this image for:
    ${request.checkOCR ? '- Extract and analyze any visible text' : ''}
    ${request.checkSymbols ? '- Detect offensive symbols or signs' : ''}
    ${request.checkGestures ? '- Identify inappropriate gestures' : ''}
    - Overall content safety`;

    // Simulated Gemini Vision API call
    return {
      model: 'Gemini Pro Vision',
      isHarmful: false,
      detectedText: '',
      harmfulElements: [],
      confidence: 0.96,
    };
  }

  private async analyzeWithClaude(request: ImageModerationRequest): Promise<any> {
    // Simulated Claude Vision API call
    return {
      model: 'Claude Sonnet Vision',
      isHarmful: false,
      detectedText: '',
      harmfulElements: [],
      confidence: 0.94,
    };
  }

  private async analyzeWithLlama(request: ImageModerationRequest): Promise<any> {
    // Simulated Llama Vision API call
    return {
      model: 'Llama Vision',
      isHarmful: false,
      detectedText: '',
      harmfulElements: [],
      confidence: 0.92,
    };
  }

  private aggregateResults(results: PromiseSettledResult<any>[]): ImageModerationResponse {
    const successful = results
      .filter((r): r is PromiseFulfilledResult<any> => r.status === 'fulfilled')
      .map(r => r.value);

    const harmfulCount = successful.filter(r => r.isHarmful).length;
    const isHarmful = harmfulCount >= 2; // Consensus of at least 2 models

    const allElements = successful.flatMap(r => r.harmfulElements || []);
    const avgConfidence = successful.reduce((sum, r) => sum + r.confidence, 0) / successful.length;

    return {
      isHarmful,
      detectedText: successful[0]?.detectedText || '',
      harmfulElements: allElements,
      confidence: avgConfidence,
      modelsUsed: successful.map(r => r.model),
    };
  }
}
