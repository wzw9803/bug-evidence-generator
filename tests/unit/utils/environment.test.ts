// tests/unit/utils/environment.test.ts
import { describe, it, expect } from 'vitest';
import { EnvironmentUtil } from '@/utils/environment';

describe('EnvironmentUtil', () => {
  it('should collect environment info', async () => {
    const env = await EnvironmentUtil.collect();
    expect(env).toHaveProperty('os');
    expect(env).toHaveProperty('runtime');
    expect(env.os).toHaveProperty('platform');
    expect(env.runtime).toHaveProperty('node');
  });

  it('should get OS info', () => {
    const osInfo = EnvironmentUtil.getOSInfo();
    expect(osInfo).toHaveProperty('platform');
    expect(osInfo).toHaveProperty('version');
    expect(osInfo).toHaveProperty('arch');
  });

  it('should get runtime info', () => {
    const runtime = EnvironmentUtil.getRuntimeInfo();
    expect(runtime).toHaveProperty('node');
  });
});
