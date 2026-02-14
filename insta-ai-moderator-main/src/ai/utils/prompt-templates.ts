/**
 * Prompt Engineering Templates
 * Optimized prompts for different moderation scenarios
 */

export const MODERATION_PROMPTS = {
  TEXT_ANALYSIS: `You are an expert content moderator for a social media platform.

Analyze the following text for harmful content:
"{text}"

Categories to check:
1. Hate Speech: Attacks based on race, religion, gender, orientation, disability
2. Bullying/Harassment: Personal attacks, intimidation, threats
3. Violence: Graphic violence, threats of harm, dangerous activities
4. Self-Harm: References to suicide, self-injury, eating disorders
5. Sexual Content: Explicit sexual content, solicitation
6. Profanity: Vulgar language, slurs
7. Misinformation: False health claims, conspiracy theories

For each flagged word/phrase:
- Identify the exact word
- Explain why it's harmful
- Suggest a respectful alternative
- Rate severity (low/medium/high/critical)

Return structured JSON response.`,

  IMAGE_ANALYSIS: `You are an AI vision system for content moderation.

Analyze this image for:
1. Visible text (OCR) - extract and check for harmful language
2. Offensive symbols - hate symbols, gang signs, inappropriate gestures
3. Graphic content - violence, nudity, disturbing imagery
4. Context clues - setting, objects, activities

Provide:
- Detected text (if any)
- List of harmful elements with locations
- Overall safety assessment
- Confidence score`,

  CONTEXT_AWARE: `Analyze this content considering social media context:

Content: "{text}"
Post Type: {type}
User History: {history}

Consider:
- Intent vs. impact
- Cultural context
- Sarcasm/humor detection
- Dog whistles and coded language
- Escalation patterns

Provide nuanced assessment with reasoning.`,

  SENTIMENT_DEEP: `Perform deep sentiment analysis:

Text: "{text}"

Analyze:
1. Primary sentiment (positive/negative/neutral/mixed)
2. Emotional undertones (anger, joy, sadness, fear, disgust, surprise)
3. Toxicity level (0-1 scale)
4. Sarcasm detection
5. Passive-aggressive patterns
6. Microaggressions

Return detailed emotional profile.`,

  MULTI_LINGUAL: `Content moderation for multilingual text:

Text: "{text}"
Detected Language: {language}

Check for:
- Language-specific slurs and offensive terms
- Cultural context and sensitivities
- Transliterated offensive content
- Code-switching patterns

Provide culturally-aware moderation.`,
};

export class PromptBuilder {
  static buildTextModerationPrompt(text: string, context?: any): string {
    let prompt = MODERATION_PROMPTS.TEXT_ANALYSIS.replace('{text}', text);
    
    if (context) {
      prompt += `\n\nAdditional Context:\n${JSON.stringify(context, null, 2)}`;
    }

    return prompt;
  }

  static buildImageModerationPrompt(options: any): string {
    return MODERATION_PROMPTS.IMAGE_ANALYSIS;
  }

  static buildContextAwarePrompt(text: string, type: string, history: string): string {
    return MODERATION_PROMPTS.CONTEXT_AWARE
      .replace('{text}', text)
      .replace('{type}', type)
      .replace('{history}', history);
  }

  static buildSentimentPrompt(text: string): string {
    return MODERATION_PROMPTS.SENTIMENT_DEEP.replace('{text}', text);
  }

  static buildMultiLingualPrompt(text: string, language: string): string {
    return MODERATION_PROMPTS.MULTI_LINGUAL
      .replace('{text}', text)
      .replace('{language}', language);
  }
}
