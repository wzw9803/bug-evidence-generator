// tests/unit/executor/iteration-manager.test.ts
import { describe, it, expect } from 'vitest';
import { IterationManager } from '@/executor/iteration-manager';
import { IterationStatus } from '@/types/iteration';

describe('IterationManager', () => {
  it('should create iteration context', () => {
    const manager = new IterationManager({ maxIterations: 5 });
    const context = manager.createContext();

    expect(context.maxIterations).toBe(5);
    expect(context.currentIteration).toBe(0);
    expect(context.results).toHaveLength(0);
  });

  it('should record iteration result', () => {
    const manager = new IterationManager({ maxIterations: 5 });
    manager.createContext();

    manager.recordResult({
      iterationNumber: 1,
      isReproduced: false,
      status: IterationStatus.FAILED,
      duration: 1000
    });

    const context = manager.getContext();
    expect(context).toBeDefined();
    expect(context!.results).toHaveLength(1);
  });

  it('should detect when max iterations reached', () => {
    const manager = new IterationManager({ maxIterations: 2 });
    manager.createContext();

    manager.recordResult({
      iterationNumber: 1,
      isReproduced: false,
      status: IterationStatus.FAILED,
      duration: 1000
    });

    expect(manager.shouldContinue()).toBe(true);

    manager.recordResult({
      iterationNumber: 2,
      isReproduced: false,
      status: IterationStatus.FAILED,
      duration: 1000
    });

    expect(manager.shouldContinue()).toBe(false);
  });

  it('should stop when bug is reproduced', () => {
    const manager = new IterationManager({ maxIterations: 5 });
    manager.createContext();

    manager.recordResult({
      iterationNumber: 1,
      isReproduced: false,
      status: IterationStatus.FAILED,
      duration: 1000
    });

    expect(manager.shouldContinue()).toBe(true);

    manager.recordResult({
      iterationNumber: 2,
      isReproduced: true,
      status: IterationStatus.SUCCESS,
      duration: 1000
    });

    expect(manager.shouldContinue()).toBe(false);
  });

  it('should throw error when recording without context', () => {
    const manager = new IterationManager({ maxIterations: 5 });

    expect(() => {
      manager.recordResult({
        iterationNumber: 1,
        isReproduced: false,
        status: IterationStatus.FAILED,
        duration: 1000
      });
    }).toThrow('Iteration context not initialized');
  });

  it('should return null when no last result exists', () => {
    const manager = new IterationManager({ maxIterations: 5 });
    manager.createContext();

    expect(manager.getLastResult()).toBeNull();
  });

  it('should return last result after recording', () => {
    const manager = new IterationManager({ maxIterations: 5 });
    manager.createContext();

    const result1 = {
      iterationNumber: 1,
      isReproduced: false,
      status: IterationStatus.FAILED as const,
      duration: 1000
    };

    manager.recordResult(result1);

    const lastResult = manager.getLastResult();
    expect(lastResult).toEqual(result1);
  });

  // Input validation tests
  describe('input validation', () => {
    it('should throw error when maxIterations is 0', () => {
      expect(() => {
        new IterationManager({ maxIterations: 0 });
      }).toThrow('maxIterations must be greater than 0');
    });

    it('should throw error when maxIterations is negative', () => {
      expect(() => {
        new IterationManager({ maxIterations: -1 });
      }).toThrow('maxIterations must be greater than 0');
    });

    it('should throw error when iterationNumber is 0', () => {
      const manager = new IterationManager({ maxIterations: 5 });
      manager.createContext();

      expect(() => {
        manager.recordResult({
          iterationNumber: 0,
          isReproduced: false,
          status: IterationStatus.FAILED,
          duration: 1000
        });
      }).toThrow('iterationNumber must be between 1 and 5');
    });

    it('should throw error when iterationNumber is negative', () => {
      const manager = new IterationManager({ maxIterations: 5 });
      manager.createContext();

      expect(() => {
        manager.recordResult({
          iterationNumber: -1,
          isReproduced: false,
          status: IterationStatus.FAILED,
          duration: 1000
        });
      }).toThrow('iterationNumber must be between 1 and 5');
    });

    it('should throw error when iterationNumber exceeds maxIterations', () => {
      const manager = new IterationManager({ maxIterations: 5 });
      manager.createContext();

      expect(() => {
        manager.recordResult({
          iterationNumber: 6,
          isReproduced: false,
          status: IterationStatus.FAILED,
          duration: 1000
        });
      }).toThrow('iterationNumber must be between 1 and 5');
    });

    it('should throw error when duration is negative', () => {
      const manager = new IterationManager({ maxIterations: 5 });
      manager.createContext();

      expect(() => {
        manager.recordResult({
          iterationNumber: 1,
          isReproduced: false,
          status: IterationStatus.FAILED,
          duration: -100
        });
      }).toThrow('duration must be non-negative');
    });

    it('should accept valid boundary values', () => {
      const manager = new IterationManager({ maxIterations: 1 });
      manager.createContext();

      // Test with iterationNumber = 1 and duration = 0 (boundary values)
      expect(() => {
        manager.recordResult({
          iterationNumber: 1,
          isReproduced: false,
          status: IterationStatus.FAILED,
          duration: 0
        });
      }).not.toThrow();
    });
  });
});
