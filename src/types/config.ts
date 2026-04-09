// src/types/config.ts
export interface BrowserConfig {
  type: 'chromium' | 'firefox' | 'webkit';
  headless: boolean;
  viewport: {
    width: number;
    height: number;
  };
  locale?: string;
  timezone?: string;
}

export interface RecordingConfig {
  actions: string[];
  screenshot: {
    enabled: boolean;
    onErrors: boolean;
  };
}

export interface EvidenceCollectionConfig {
  console: {
    enabled: boolean;
    types: string[];
  };
  network: {
    enabled: boolean;
  };
}

export interface Config {
  name: string;
  version?: string;
  browser: BrowserConfig;
  recording: RecordingConfig;
  evidence: EvidenceCollectionConfig;
}
