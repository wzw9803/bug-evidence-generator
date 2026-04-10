// src/executor/iteration-manager.ts
import type { IterationResult, IterationContext } from '@/types/iteration';

export interface IterationManagerConfig {
  maxIterations: number;
}

export class IterationManager {
  private context: IterationContext | null = null;

  constructor(private config: IterationManagerConfig) {}

  createContext(): IterationContext {
    this.context = {
      maxIterations: this.config.maxIterations,
      currentIteration: 0,
      results: []
    };
    return this.context;
  }

  recordResult(result: IterationResult): void {
    if (!this.context) {
      throw new Error('Iteration context not initialized');
    }

    this.context.results.push(result);
    this.context.currentIteration = result.iterationNumber;
  }

  shouldContinue(): boolean {
    if (!this.context) {
      return false;
    }

    // Bug 已复现，不需要继续
    const lastResult = this.context.results[this.context.results.length - 1];
    if (lastResult?.isReproduced) {
      return false;
    }

    // 达到最大迭代次数
    return this.context.currentIteration < this.context.maxIterations;
  }

  getContext(): IterationContext | null {
    return this.context;
  }

  getLastResult(): IterationResult | null {
    if (!this.context || this.context.results.length === 0) {
      return null;
    }
    return this.context.results[this.context.results.length - 1];
  }
}
