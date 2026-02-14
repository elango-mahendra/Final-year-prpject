/**
 * Model Performance Tracker
 * Monitors accuracy, latency, and reliability of each LLM
 */

export interface ModelMetrics {
  modelName: string;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageLatency: number;
  accuracyScore: number;
  lastUsed: Date;
  costPerRequest: number;
}

export class ModelPerformanceTracker {
  private static instance: ModelPerformanceTracker;
  private metrics: Map<string, ModelMetrics> = new Map();

  private constructor() {
    this.initializeMetrics();
  }

  static getInstance(): ModelPerformanceTracker {
    if (!ModelPerformanceTracker.instance) {
      ModelPerformanceTracker.instance = new ModelPerformanceTracker();
    }
    return ModelPerformanceTracker.instance;
  }

  private initializeMetrics(): void {
    const models = [
      'google/gemini-2.5-flash',
      'google/gemini-2.0-pro',
      'anthropic/claude-3.5-sonnet',
      'openai/gpt-4-turbo',
      'meta/llama-3.2-90b-vision',
    ];

    models.forEach(model => {
      this.metrics.set(model, {
        modelName: model,
        totalRequests: 0,
        successfulRequests: 0,
        failedRequests: 0,
        averageLatency: 0,
        accuracyScore: 0.95,
        lastUsed: new Date(),
        costPerRequest: 0.001,
      });
    });
  }

  recordRequest(modelName: string, latency: number, success: boolean): void {
    const metric = this.metrics.get(modelName);
    if (!metric) return;

    metric.totalRequests++;
    if (success) {
      metric.successfulRequests++;
    } else {
      metric.failedRequests++;
    }

    metric.averageLatency = 
      (metric.averageLatency * (metric.totalRequests - 1) + latency) / metric.totalRequests;
    metric.lastUsed = new Date();

    this.metrics.set(modelName, metric);
  }

  getMetrics(modelName: string): ModelMetrics | undefined {
    return this.metrics.get(modelName);
  }

  getAllMetrics(): ModelMetrics[] {
    return Array.from(this.metrics.values());
  }

  getBestPerformingModel(): string {
    let best: ModelMetrics | null = null;
    
    this.metrics.forEach(metric => {
      const score = (metric.successfulRequests / metric.totalRequests) * 
                    (1 / metric.averageLatency) * 
                    metric.accuracyScore;
      
      if (!best || score > this.calculateScore(best)) {
        best = metric;
      }
    });

    return best?.modelName || 'google/gemini-2.5-flash';
  }

  private calculateScore(metric: ModelMetrics): number {
    return (metric.successfulRequests / metric.totalRequests) * 
           (1 / metric.averageLatency) * 
           metric.accuracyScore;
  }

  resetMetrics(): void {
    this.initializeMetrics();
  }
}
