// src/executor/iteration-manager.ts
import type { IterationResult, IterationContext } from '@/types/iteration';

export interface IterationManagerConfig {
  maxIterations: number;
}

export class IterationManager {
  private context: IterationContext | null = null;

  constructor(private config: IterationManagerConfig) {
    if (config.maxIterations <= 0) {
      throw new Error('maxIterations must be greater than 0');
    }
  }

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

    // 验证 iterationNumber
    if (result.iterationNumber <= 0 || result.iterationNumber > this.context.maxIterations) {
      throw new Error(`iterationNumber must be between 1 and ${this.context.maxIterations}`);
    }

    // 验证 duration
    if (result.duration < 0) {
      throw new Error('duration must be non-negative');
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
