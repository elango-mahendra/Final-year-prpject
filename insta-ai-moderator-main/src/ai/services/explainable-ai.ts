/**
 * Explainable AI Integration Service
 * Combines BERT, SHAP, Grad-CAM, and DICE for comprehensive model interpretability
 */

import { BERTClassifier } from './bert-classifier';
import { SHAPExplainer } from './shap-explainer';
import { GradCAMVisualizer } from './gradcam-visualizer';
import { DICEGenerator } from './dice-generator';

export interface ExplainableAIResult {
  // Model predictions
  bertClassification?: any;
  moderationDecision: {
    isHarmful: boolean;
    confidence: number;
    categories: string[];
  };
  
  // Explanations
  shapExplanation?: any;
  gradcamVisualization?: any;
  counterfactuals?: any;
  
  // Summary
  humanReadableExplanation: string;
  actionableInsights: string[];
  
  // Metadata
  processingTime: number;
  modelsUsed: string[];
}

export class ExplainableAIService {
  private bertClassifier = new BERTClassifier();
  private shapExplainer = new SHAPExplainer();
  private gradcamVisualizer = new GradCAMVisualizer();
  private diceGenerator = new DICEGenerator();

  /**
   * Comprehensive explainable AI analysis for text content
   */
  async explainTextModeration(text: string): Promise<ExplainableAIResult> {
    const startTime = Date.now();
    const modelsUsed: string[] = [];

    // 1. BERT Classification
    modelsUsed.push('BERT');
    const bertResult = await this.bertClassifier.classify(text);
    const isHarmful = Math.max(...bertResult.scores) > 0.5;
    const confidence = Math.max(...bertResult.scores);
    const categories = bertResult.labels.filter((_, i) => bertResult.scores[i] > 0.3);

    // 2. SHAP Explanation
    modelsUsed.push('SHAP');
    const shapExplanation = await this.shapExplainer.explain(text, confidence, 'bert');
    const shapText = this.shapExplainer.generateTextExplanation(shapExplanation);

    // 3. DICE Counterfactuals (if harmful)
    let counterfactuals;
    if (isHarmful) {
      modelsUsed.push('DICE');
      counterfactuals = await this.diceGenerator.generate(text, confidence, 0.3);
    }

    // 4. Generate human-readable explanation
    const humanReadableExplanation = this.generateTextExplanation(
      isHarmful,
      confidence,
      categories,
      shapExplanation,
      counterfactuals
    );

    // 5. Generate actionable insights
    const actionableInsights = this.generateActionableInsights(
      isHarmful,
      shapExplanation,
      counterfactuals
    );

    return {
      bertClassification: bertResult,
      moderationDecision: {
        isHarmful,
        confidence,
        categories,
      },
      shapExplanation,
      counterfactuals,
      humanReadableExplanation,
      actionableInsights,
      processingTime: Date.now() - startTime,
      modelsUsed,
    };
  }

  /**
   * Comprehensive explainable AI analysis for image content
   */
  async explainImageModeration(imageBase64: string, prediction: string): Promise<ExplainableAIResult> {
    const startTime = Date.now();
    const modelsUsed: string[] = [];

    // 1. Grad-CAM Visualization
    modelsUsed.push('Grad-CAM');
    const gradcamResult = await this.gradcamVisualizer.visualize(
      imageBase64,
      prediction,
      'harmful_content'
    );

    const isHarmful = gradcamResult.confidence > 0.5;
    const confidence = gradcamResult.confidence;

    // 2. Generate human-readable explanation
    const humanReadableExplanation = this.generateImageExplanation(
      isHarmful,
      confidence,
      gradcamResult
    );

    // 3. Generate actionable insights
    const actionableInsights = this.generateImageInsights(gradcamResult);

    return {
      moderationDecision: {
        isHarmful,
        confidence,
        categories: [prediction],
      },
      gradcamVisualization: gradcamResult,
      humanReadableExplanation,
      actionableInsights,
      processingTime: Date.now() - startTime,
      modelsUsed,
    };
  }

  private generateTextExplanation(
    isHarmful: boolean,
    confidence: number,
    categories: string[],
    shapExplanation: any,
    counterfactuals?: any
  ): string {
    let explanation = `Content Analysis Result:\n\n`;
    
    explanation += `Decision: ${isHarmful ? '❌ HARMFUL' : '✅ SAFE'}\n`;
    explanation += `Confidence: ${(confidence * 100).toFixed(1)}%\n\n`;

    if (isHarmful && categories.length > 0) {
      explanation += `Detected Issues:\n`;
      categories.forEach(cat => {
        explanation += `  • ${cat.replace('_', ' ').toUpperCase()}\n`;
      });
      explanation += `\n`;
    }

    explanation += `Feature Importance (SHAP Analysis):\n`;
    const topFeatures = shapExplanation.topFeatures.slice(0, 5);
    topFeatures.forEach((f: any, i: number) => {
      explanation += `  ${i + 1}. ${f.feature}: ${(f.importance * 100).toFixed(1)}% impact\n`;
    });

    if (counterfactuals && counterfactuals.counterfactuals.length > 0) {
      explanation += `\n${counterfactuals.summary}\n`;
    }

    return explanation;
  }

  private generateImageExplanation(
    isHarmful: boolean,
    confidence: number,
    gradcamResult: any
  ): string {
    let explanation = `Image Analysis Result:\n\n`;
    
    explanation += `Decision: ${isHarmful ? '❌ HARMFUL' : '✅ SAFE'}\n`;
    explanation += `Confidence: ${(confidence * 100).toFixed(1)}%\n\n`;

    explanation += `Grad-CAM Analysis:\n`;
    explanation += gradcamResult.explanation;

    return explanation;
  }

  private generateActionableInsights(
    isHarmful: boolean,
    shapExplanation: any,
    counterfactuals?: any
  ): string[] {
    const insights: string[] = [];

    if (!isHarmful) {
      insights.push('✅ Content meets community guidelines');
      return insights;
    }

    // From SHAP
    const topHarmful = shapExplanation.topFeatures
      .filter((f: any) => {
        const sv = shapExplanation.shapValues.find((s: any) => s.feature === f.feature);
        return sv && sv.contribution > 0;
      })
      .slice(0, 3);

    topHarmful.forEach((f: any) => {
      insights.push(`⚠️ Remove or rephrase: "${f.feature}"`);
    });

    // From DICE
    if (counterfactuals && counterfactuals.counterfactuals.length > 0) {
      const easiest = counterfactuals.counterfactuals[0];
      easiest.changes.forEach((change: any) => {
        insights.push(`💡 Suggestion: Replace "${change.original}" with "${change.replacement}"`);
      });
    }

    return insights;
  }

  private generateImageInsights(gradcamResult: any): string[] {
    const insights: string[] = [];

    const topRegions = gradcamResult.heatmaps.values().next().value?.importantRegions || [];
    
    topRegions.slice(0, 3).forEach((region: any, i: number) => {
      insights.push(`⚠️ Region ${i + 1} at (${region.x}, ${region.y}): ${region.label}`);
    });

    if (topRegions.length > 0) {
      insights.push('💡 Consider cropping or editing the highlighted regions');
    }

    return insights;
  }

  /**
   * Generate comprehensive report combining all XAI methods
   */
  async generateComprehensiveReport(
    content: string | { type: 'image'; data: string },
    contentType: 'text' | 'image'
  ): Promise<{
    report: string;
    visualizations: any[];
    recommendations: string[];
  }> {
    let result: ExplainableAIResult;

    if (contentType === 'text' && typeof content === 'string') {
      result = await this.explainTextModeration(content);
    } else if (contentType === 'image' && typeof content === 'object') {
      result = await this.explainImageModeration(content.data, 'harmful_content');
    } else {
      throw new Error('Invalid content type');
    }

    const report = this.formatComprehensiveReport(result);
    const visualizations = this.extractVisualizations(result);
    const recommendations = result.actionableInsights;

    return {
      report,
      visualizations,
      recommendations,
    };
  }

  private formatComprehensiveReport(result: ExplainableAIResult): string {
    let report = `═══════════════════════════════════════════════════════\n`;
    report += `        EXPLAINABLE AI MODERATION REPORT\n`;
    report += `═══════════════════════════════════════════════════════\n\n`;

    report += `Models Used: ${result.modelsUsed.join(', ')}\n`;
    report += `Processing Time: ${result.processingTime}ms\n\n`;

    report += `───────────────────────────────────────────────────────\n`;
    report += result.humanReadableExplanation;
    report += `\n───────────────────────────────────────────────────────\n\n`;

    report += `ACTIONABLE INSIGHTS:\n`;
    result.actionableInsights.forEach(insight => {
      report += `${insight}\n`;
    });

    report += `\n═══════════════════════════════════════════════════════\n`;

    return report;
  }

  private extractVisualizations(result: ExplainableAIResult): any[] {
    const visualizations: any[] = [];

    if (result.shapExplanation) {
      visualizations.push({
        type: 'shap',
        data: result.shapExplanation.visualizationData,
      });
    }

    if (result.gradcamVisualization) {
      visualizations.push({
        type: 'gradcam',
        data: result.gradcamVisualization.heatmaps,
      });
    }

    if (result.counterfactuals) {
      visualizations.push({
        type: 'counterfactuals',
        data: result.counterfactuals.counterfactuals,
      });
    }

    return visualizations;
  }
}
