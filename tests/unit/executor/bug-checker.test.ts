// tests/unit/executor/bug-checker.test.ts
import { describe, it, expect } from 'vitest';
import { BugChecker } from '@/executor/bug-checker';
import { BugReproductionStatus } from '@/types';

describe('BugChecker', () => {
  it('should detect console errors', async () => {
    const checker = new BugChecker({ autoDetect: true });
    const result = await checker.check({
      consoleLogs: [{ type: 'error', text: 'Uncaught TypeError', location: 'file.js:1', timestamp: Date.now() }]
    });

    expect(result.status).toBe(BugReproductionStatus.REPRODUCED);
    expect(result.confidence).toBeGreaterThan(0.7);
  });

  it('should detect network failures', async () => {
    const checker = new BugChecker({ autoDetect: true });
    const result = await checker.check({
      networkLogs: [{ status: 500, url: '/api/error', method: 'GET', timestamp: Date.now() }]
    });

    expect(result.status).toBe(BugReproductionStatus.REPRODUCED);
  });

  it('should mark uncertain when no clear evidence', async () => {
    const checker = new BugChecker({ autoDetect: true });
    const result = await checker.check({
      consoleLogs: [{ type: 'log', text: 'Normal log', location: 'file.js:1', timestamp: Date.now() }]
    });

    expect(result.status).toBe(BugReproductionStatus.UNCERTAIN);
  });
});
