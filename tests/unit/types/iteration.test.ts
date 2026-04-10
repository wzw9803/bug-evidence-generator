// tests/unit/types/iteration.test.ts
import { describe, it, expect } from 'vitest';
import type { IterationResult, AdjustmentAction } from '@/types/iteration';
import { IterationStatus } from '@/types/iteration';

describe('Iteration Types', () => {
  it('should accept valid iteration result', () => {
    const result: IterationResult = {
      iterationNumber: 1,
      isReproduced: false,
      status: IterationStatus.SUCCESS,
      duration: 1000,
      feedback: {
        screenshot: 'screenshot-1.png',
        error: new Error('Button not found')
      }
    };
    expect(result.iterationNumber).toBe(1);
    expect(result.isReproduced).toBe(false);
  });

  it('should accept adjustment actions', () => {
    const action: AdjustmentAction = {
      type: 'edit-step',
      stepIndex: 2,
      newStep: { action: 'click', selector: '#new-button' }
    };
    expect(action.type).toBe('edit-step');
  });
});
