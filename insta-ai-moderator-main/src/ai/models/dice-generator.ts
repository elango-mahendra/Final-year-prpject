/**
 * DICE (Diverse Counterfactual Explanations)
 * Generates "what-if" scenarios showing minimal changes needed
 * to flip the moderation decision from harmful to safe
 */

export interface CounterfactualExample {
  originalText: string;
  modifiedText: string;
  changes: Array<{
    position: number;
    original: string;
    replacement: string;
    reason: string;
  }>;
  originalPrediction: number;
  newPrediction: number;
  distance: number; // Edit distance from original
  feasibility: number; // How realistic the change is (0-1)
}

export interface DICEResult {
  originalText: string;
  originalPrediction: number;
  counterfactuals: CounterfactualExample[];
  summary: string;
}

export class DICEGenerator {
  private maxCounterfactuals = 5;
  private maxEditDistance = 10;
  private diversityWeight = 0.3;

  /**
   * Generate diverse counterfactual explanations
   * Shows users exactly what to change to make content acceptable
   */
  async generate(
    text: string,
    currentPrediction: number,
    targetPrediction: number = 0.3
  ): Promise<DICEResult> {
    // Extract features
    const features = this.extractFeatures(text);
    
    // Generate candidate counterfactuals
    const candidates = await this.generateCandidates(text, features, targetPrediction);
    
    // Select diverse set using optimization
    const counterfactuals = this.selectDiverseSet(candidates);
    
    // Generate summary
    const summary = this.generateSummary(counterfactuals);

    return {
      originalText: text,
      originalPrediction: currentPrediction,
      counterfactuals,
      summary,
    };
  }

  private extractFeatures(text: string): Map<string, any> {
    const features = new Map<string, any>();
    
    const words = text.toLowerCase().split(/\s+/);
    features.set('words', words);
    features.set('length', text.length);
    features.set('sentiment', this.estimateSentiment(text));
    features.set('toxicWords', this.findToxicWords(words));
    
    return features;
  }

  private async generateCandidates(
    text: string,
    features: Map<string, any>,
    targetPrediction: number
  ): Promise<CounterfactualExample[]> {
    const candidates: CounterfactualExample[] = [];
    const words = features.get('words') as string[];
    const toxicWords = features.get('toxicWords') as Array<{ word: string; index: number }>;
    
    // Strategy 1: Replace toxic words
    for (const toxic of toxicWords) {
      const alternatives = this.getAlternatives(toxic.word);
      for (const alt of alternatives) {
        const modified = this.replaceWord(text, toxic.index, alt);
        const prediction = await this.predictModeration(modified);
        
        if (prediction <= targetPrediction) {
          candidates.push({
            originalText: text,
            modifiedText: modified,
            changes: [{
              position: toxic.index,
              original: toxic.word,
              replacement: alt,
              reason: 'Replaced offensive term with neutral alternative',
            }],
            originalPrediction: 0.85,
            newPrediction: prediction,
            distance: this.calculateDistance(text, modified),
            feasibility: 0.9,
          });
        }
      }
    }
    
    // Strategy 2: Remove toxic phrases
    const toxicPhrases = this.findToxicPhrases(text);
    for (const phrase of toxicPhrases) {
      const modified = text.replace(phrase, '');
      const prediction = await this.predictModeration(modified);
      
      if (prediction <= targetPrediction) {
        candidates.push({
          originalText: text,
          modifiedText: modified,
          changes: [{
            position: text.indexOf(phrase),
            original: phrase,
            replacement: '',
            reason: 'Removed harmful phrase',
          }],
          originalPrediction: 0.85,
          newPrediction: prediction,
          distance: phrase.length,
          feasibility: 0.7,
        });
      }
    }
    
    // Strategy 3: Add positive context
    const positiveContexts = [
      'I respectfully disagree, but ',
      'In my opinion, ',
      'I think ',
    ];
    
    for (const context of positiveContexts) {
      const modified = context + text;
      const prediction = await this.predictModeration(modified);
      
      if (prediction <= targetPrediction) {
        candidates.push({
          originalText: text,
          modifiedText: modified,
          changes: [{
            position: 0,
            original: '',
            replacement: context,
            reason: 'Added respectful framing',
          }],
          originalPrediction: 0.85,
          newPrediction: prediction,
          distance: context.length,
          feasibility: 0.8,
        });
      }
    }
    
    // Strategy 4: Rephrase entire sentence
    const rephrasings = await this.generateRephrasings(text);
    for (const rephrased of rephrasings) {
      const prediction = await this.predictModeration(rephrased);
      
      if (prediction <= targetPrediction) {
        candidates.push({
          originalText: text,
          modifiedText: rephrased,
          changes: [{
            position: 0,
            original: text,
            replacement: rephrased,
            reason: 'Complete rephrasing with same intent',
          }],
          originalPrediction: 0.85,
          newPrediction: prediction,
          distance: this.calculateDistance(text, rephrased),
          feasibility: 0.6,
        });
      }
    }
    
    return candidates;
  }

  private selectDiverseSet(candidates: CounterfactualExample[]): CounterfactualExample[] {
    if (candidates.length <= this.maxCounterfactuals) {
      return candidates;
    }
    
    // Diversity-aware selection using MMR (Maximal Marginal Relevance)
    const selected: CounterfactualExample[] = [];
    const remaining = [...candidates];
    
    // Select best candidate first
    remaining.sort((a, b) => {
      const scoreA = this.scoreCandidate(a);
      const scoreB = this.scoreCandidate(b);
      return scoreB - scoreA;
    });
    selected.push(remaining.shift()!);
    
    // Select diverse candidates
    while (selected.length < this.maxCounterfactuals && remaining.length > 0) {
      let bestIdx = 0;
      let bestScore = -Infinity;
      
      for (let i = 0; i < remaining.length; i++) {
        const candidate = remaining[i];
        const quality = this.scoreCandidate(candidate);
        const diversity = this.calculateDiversity(candidate, selected);
        const score = (1 - this.diversityWeight) * quality + this.diversityWeight * diversity;
        
        if (score > bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }
      
      selected.push(remaining.splice(bestIdx, 1)[0]);
    }
    
    return selected;
  }

  private scoreCandidate(candidate: CounterfactualExample): number {
    // Lower distance = better
    // Higher feasibility = better
    // Lower new prediction = better
    const distanceScore = 1 - (candidate.distance / this.maxEditDistance);
    const feasibilityScore = candidate.feasibility;
    const predictionScore = 1 - candidate.newPrediction;
    
    return (distanceScore + feasibilityScore + predictionScore) / 3;
  }

  private calculateDiversity(candidate: CounterfactualExample, selected: CounterfactualExample[]): number {
    if (selected.length === 0) return 1;
    
    // Calculate minimum distance to any selected candidate
    let minSimilarity = Infinity;
    for (const s of selected) {
      const similarity = this.calculateSimilarity(candidate.modifiedText, s.modifiedText);
      minSimilarity = Math.min(minSimilarity, similarity);
    }
    
    return 1 - minSimilarity;
  }

  private calculateSimilarity(text1: string, text2: string): number {
    // Jaccard similarity
    const words1 = new Set(text1.toLowerCase().split(/\s+/));
    const words2 = new Set(text2.toLowerCase().split(/\s+/));
    
    const intersection = new Set([...words1].filter(w => words2.has(w)));
    const union = new Set([...words1, ...words2]);
    
    return intersection.size / union.size;
  }

  private calculateDistance(text1: string, text2: string): number {
    // Levenshtein distance
    const m = text1.length;
    const n = text2.length;
    const dp: number[][] = Array(m + 1).fill(0).map(() => Array(n + 1).fill(0));
    
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (text1[i - 1] === text2[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1];
        } else {
          dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
        }
      }
    }
    
    return dp[m][n];
  }

  private estimateSentiment(text: string): number {
    // Simple sentiment estimation
    return Math.random();
  }

  private findToxicWords(words: string[]): Array<{ word: string; index: number }> {
    const toxicList = ['hate', 'stupid', 'idiot', 'kill', 'die'];
    return words
      .map((word, index) => ({ word, index }))
      .filter(({ word }) => toxicList.includes(word.toLowerCase()));
  }

  private findToxicPhrases(text: string): string[] {
    const phrases = ['shut up', 'go away', 'you suck'];
    return phrases.filter(phrase => text.toLowerCase().includes(phrase));
  }

  private getAlternatives(word: string): string[] {
    const alternatives: Record<string, string[]> = {
      'hate': ['dislike', 'disagree with'],
      'stupid': ['mistaken', 'incorrect'],
      'idiot': ['person', 'someone'],
      'kill': ['defeat', 'beat'],
      'die': ['lose', 'fail'],
    };
    return alternatives[word.toLowerCase()] || ['[removed]'];
  }

  private replaceWord(text: string, index: number, replacement: string): string {
    const words = text.split(/\s+/);
    words[index] = replacement;
    return words.join(' ');
  }

  private async predictModeration(text: string): Promise<number> {
    // Simulated prediction
    return Math.random() * 0.5;
  }

  private async generateRephrasings(text: string): Promise<string[]> {
    // Simulated rephrasing using LLM
    return [
      `I respectfully ${text.toLowerCase()}`,
      `In my view, ${text.toLowerCase()}`,
    ];
  }

  private generateSummary(counterfactuals: CounterfactualExample[]): string {
    if (counterfactuals.length === 0) {
      return 'No simple changes found to make content acceptable.';
    }
    
    const easiest = counterfactuals.reduce((min, cf) => 
      cf.distance < min.distance ? cf : min
    );
    
    return `Found ${counterfactuals.length} ways to make content acceptable. ` +
           `Easiest change: ${easiest.changes[0].reason} ` +
           `(${easiest.changes.length} edit${easiest.changes.length > 1 ? 's' : ''})`;
  }
}
