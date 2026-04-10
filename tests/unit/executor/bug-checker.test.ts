// tests/unit/executor/bug-checker.test.ts
import { describe, it, expect } from 'vitest';
import { BugChecker } from '@/executor/bug-checker';
import { BugReproductionStatus } from '@/types';
import type { BugCheckContext } from '@/types/bug-check';

describe('BugChecker', () => {
  it('should detect console errors', async () => {
    const checker = new BugChecker();
    const context: BugCheckContext = {
      step: { id: 1, instruction: 'Test step', action: 'navigate', target: '/test' },
      evidence: {
        console: [{ type: 'error', text: 'Uncaught TypeError', location: 'file.js:1', timestamp: Date.now() }],
        network: [],
        errors: [],
        screenshots: []
      },
      bugDescription: 'Test bug'
    };
    const result = await checker.check(context);

    expect(result.status).toBe(BugReproductionStatus.REPRODUCED);
    expect(result.confidence).toBeGreaterThan(0.7);
  });

  it('should detect network failures', async () => {
    const checker = new BugChecker();
    const context: BugCheckContext = {
      step: { id: 1, instruction: 'Test step', action: 'navigate', target: '/test' },
      evidence: {
        console: [],
        network: [{ status: 500, url: '/api/error', method: 'GET', timestamp: Date.now() }],
        errors: [],
        screenshots: []
      },
      bugDescription: 'Test bug'
    };
    const result = await checker.check(context);

    expect(result.status).toBe(BugReproductionStatus.REPRODUCED);
  });

  it('should mark uncertain when no clear evidence', async () => {
    const checker = new BugChecker();
    const context: BugCheckContext = {
      step: { id: 1, instruction: 'Test step', action: 'navigate', target: '/test' },
      evidence: {
        console: [{ type: 'log', text: 'Normal log', location: 'file.js:1', timestamp: Date.now() }],
        network: [],
        errors: [],
        screenshots: []
      },
      bugDescription: 'Test bug'
    };
    const result = await checker.check(context);

    expect(result.status).toBe(BugReproductionStatus.UNCERTAIN);
  });
});
