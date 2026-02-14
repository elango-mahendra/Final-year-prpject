/**
 * Text Moderation Service
 * Uses Google Gemini for advanced text analysis
 */

import { LLM_PROVIDERS } from '../config/llm-providers';

export interface TextModerationRequest {
  text: string;
  context?: string;
  language?: string;
}

export interface TextModerationResponse {
  isHarmful: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
  categories: string[];
  flaggedWords: Array<{
    word: string;
    reason: string;
    alternative: string;
    position: number;
  }>;
  suggestedText: string;
  confidence: number;
}

export class TextModerationService {
  private provider = LLM_PROVIDERS.GEMINI_FLASH;

  async analyze(request: TextModerationRequest): Promise<TextModerationResponse> {
    const prompt = this.buildPrompt(request);
    const response = await this.callGemini(prompt);
    return this.parseResponse(response, request.text);
  }

  private buildPrompt(request: TextModerationRequest): string {
    return `Analyze the following text for harmful content:
    
Text: "${request.text}"
${request.context ? `Context: ${request.context}` : ''}

Check for:
- Hate speech and discrimination
- Bullying and harassment
- Violence and threats
- Profanity and vulgarity
- Self-harm references
- Sexual content
- Misinformation

Provide detailed analysis with specific flagged words, reasons, and alternatives.`;
  }

  private async callGemini(prompt: string): Promise<any> {
    // Simulated API call
    return {
      isHarmful: false,
      severity: 'low',
      categories: [],
      flaggedWords: [],
      confidence: 0.98,
    };
  }

  private parseResponse(response: any, originalText: string): TextModerationResponse {
    return {
      ...response,
      suggestedText: originalText,
    };
  }
}
