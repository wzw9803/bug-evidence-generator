// tests/unit/collector/console-collector.test.ts
import { describe, it, expect } from 'vitest';
import { ConsoleCollector } from '@/collector/console-collector';

describe('ConsoleCollector', () => {
  it('should collect console logs', () => {
    const collector = new ConsoleCollector();

    collector.addLog('log', 'Test message', 'file.js:1');
    collector.addLog('error', 'Error message', 'file.js:2');

    const logs = collector.getLogs();
    expect(logs).toHaveLength(2);
    expect(logs[0].type).toBe('log');
    expect(logs[1].type).toBe('error');
  });

  it('should filter logs by type', () => {
    const collector = new ConsoleCollector(['error']);

    collector.addLog('log', 'Test', 'file.js:1');
    collector.addLog('error', 'Error', 'file.js:2');

    const logs = collector.getLogs();
    expect(logs).toHaveLength(1);
    expect(logs[0].type).toBe('error');
  });
});
