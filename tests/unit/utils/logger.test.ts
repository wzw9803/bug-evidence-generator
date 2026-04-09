// tests/unit/utils/logger.test.ts
import { describe, it, expect, vi } from 'vitest';
import { Logger } from '@/utils/logger';

describe('Logger', () => {
  it('should log info message', () => {
    const consoleSpy = vi.spyOn(console, 'log');
    const logger = new Logger();
    logger.info('Test message');
    expect(consoleSpy).toHaveBeenCalled();
  });

  it('should log error message', () => {
    const consoleSpy = vi.spyOn(console, 'error');
    const logger = new Logger();
    logger.error('Error message');
    expect(consoleSpy).toHaveBeenCalled();
  });

  it('should log warning message', () => {
    const consoleSpy = vi.spyOn(console, 'warn');
    const logger = new Logger();
    logger.warn('Warning message');
    expect(consoleSpy).toHaveBeenCalled();
  });

  it('should log step message', () => {
    const consoleSpy = vi.spyOn(console, 'log');
    const logger = new Logger();
    logger.step(1, 'Click button');
    expect(consoleSpy).toHaveBeenCalled();
  });

  it('should log debug message', () => {
    const consoleSpy = vi.spyOn(console, 'log');
    const logger = new Logger();
    logger.debug('Debug message');
    expect(consoleSpy).toHaveBeenCalled();
  });
});
