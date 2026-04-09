// src/config/loader.ts
import { FileUtil } from '@/utils/file';
import type { Config } from '@/types';
import { getDefaultConfig, resolveConfig } from './resolver';

export class ConfigLoader {
  async load(configPath: string): Promise<Config> {
    const exists = await FileUtil.exists(configPath);

    if (!exists) {
      console.warn(`Config file not found: ${configPath}, using default config`);
      return getDefaultConfig();
    }

    try {
      const config = await FileUtil.readJSON<Partial<Config>>(configPath);
      return resolveConfig(config);
    } catch (error) {
      console.error(`Failed to load config from ${configPath}:`, error);
      return getDefaultConfig();
    }
  }
}
