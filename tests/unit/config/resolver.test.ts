// tests/unit/config/resolver.test.ts
import { describe, it, expect } from 'vitest';
import { resolveConfig, getDefaultConfig } from '@/config/resolver';
import type { Config } from '@/types';

describe('resolveConfig', () => {
  it('should return default config when no partial config provided', () => {
    const result = resolveConfig({});
    const defaults = getDefaultConfig();

    expect(result).toEqual(defaults);
  });

  it('should merge top-level properties', () => {
    const result = resolveConfig({ name: 'custom-name' });

    expect(result.name).toBe('custom-name');
    expect(result.browser.type).toBe('chromium');
  });

  it('should perform deep merge for browser.viewport', () => {
    const partial = {
      browser: {
        viewport: {
          width: 1280
        }
      }
    } as Partial<Config>;

    const result = resolveConfig(partial);

    expect(result.browser.viewport.width).toBe(1280);
    expect(result.browser.viewport.height).toBe(1080); // 保留默认值
    expect(result.browser.type).toBe('chromium'); // 保留默认值
    expect(result.browser.headless).toBe(false); // 保留默认值
  });

  it('should perform deep merge for recording.screenshot', () => {
    const partial = {
      recording: {
        screenshot: {
          enabled: false
        }
      }
    } as Partial<Config>;

    const result = resolveConfig(partial);

    expect(result.recording.screenshot.enabled).toBe(false);
    expect(result.recording.screenshot.onErrors).toBe(true); // 保留默认值
    expect(result.recording.actions).toEqual(['click', 'fill', 'goto', 'scroll', 'hover']); // 保留默认值
  });

  it('should perform deep merge for evidence.console', () => {
    const partial = {
      evidence: {
        console: {
          types: ['error']
        }
      }
    } as Partial<Config>;

    const result = resolveConfig(partial);

    expect(result.evidence.console.types).toEqual(['error']);
    expect(result.evidence.console.enabled).toBe(true); // 保留默认值
    expect(result.evidence.network.enabled).toBe(true); // 保留默认值
  });

  it('should perform deep merge for evidence.network', () => {
    const partial = {
      evidence: {
        network: {
          enabled: false
        }
      }
    } as Partial<Config>;

    const result = resolveConfig(partial);

    expect(result.evidence.network.enabled).toBe(false);
    expect(result.evidence.console.enabled).toBe(true); // 保留默认值
    expect(result.evidence.console.types).toEqual(['log', 'warn', 'error']); // 保留默认值
  });

  it('should handle multiple nested properties simultaneously', () => {
    const partial = {
      browser: {
        type: 'firefox',
        viewport: {
          height: 768
        }
      },
      recording: {
        actions: ['click'],
        screenshot: {
          onErrors: false
        }
      },
      evidence: {
        console: {
          types: ['warn']
        }
      }
    } as Partial<Config>;

    const result = resolveConfig(partial);

    // Browser 验证
    expect(result.browser.type).toBe('firefox');
    expect(result.browser.viewport.width).toBe(1920); // 保留默认值
    expect(result.browser.viewport.height).toBe(768);
    expect(result.browser.headless).toBe(false); // 保留默认值

    // Recording 验证
    expect(result.recording.actions).toEqual(['click']);
    expect(result.recording.screenshot.enabled).toBe(true); // 保留默认值
    expect(result.recording.screenshot.onErrors).toBe(false);

    // Evidence 验证
    expect(result.evidence.console.types).toEqual(['warn']);
    expect(result.evidence.console.enabled).toBe(true); // 保留默认值
    expect(result.evidence.network.enabled).toBe(true); // 保留默认值
  });
});
