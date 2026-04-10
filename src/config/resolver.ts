// src/config/resolver.ts
import type { Config } from '@/types';

export function getDefaultConfig(): Config {
  return {
    name: 'bug-evidence-generator',
    browser: {
      type: 'chromium',
      headless: false,
      viewport: {
        width: 1920,
        height: 1080
      }
    },
    recording: {
      actions: ['click', 'fill', 'goto', 'scroll', 'hover'],
      screenshot: {
        enabled: true,
        onErrors: true
      }
    },
    evidence: {
      console: {
        enabled: true,
        types: ['log', 'warn', 'error']
      },
      network: {
        enabled: true
      }
    }
  };
}

export function resolveConfig(config: Partial<Config>): Config {
  const defaultConfig = getDefaultConfig();
  return {
    ...defaultConfig,
    ...config,
    browser: {
      ...defaultConfig.browser,
      ...config.browser,
      viewport: {
        ...defaultConfig.browser.viewport,
        ...config.browser?.viewport
      }
    },
    recording: {
      ...defaultConfig.recording,
      ...config.recording,
      screenshot: {
        ...defaultConfig.recording.screenshot,
        ...config.recording?.screenshot
      }
    },
    evidence: {
      ...defaultConfig.evidence,
      ...config.evidence,
      console: {
        ...defaultConfig.evidence.console,
        ...config.evidence?.console
      },
      network: {
        ...defaultConfig.evidence.network,
        ...config.evidence?.network
      }
    }
  };
}
