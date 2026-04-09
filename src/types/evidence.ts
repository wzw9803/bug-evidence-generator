// src/types/evidence.ts
import type { Step } from './step';

export interface ConsoleLog {
  type: 'log' | 'warn' | 'error' | 'info';
  text: string;
  location: string;
  timestamp: number;
}

export interface NetworkLog {
  method: string;
  url: string;
  status?: number;
  requestHeaders?: Record<string, string>;
  responseHeaders?: Record<string, string>;
  requestBody?: string;
  responseBody?: string;
  timestamp: number;
}

export interface ErrorLog {
  name: string;
  message: string;
  stack?: string;
  timestamp: number;
}

export interface Evidence {
  console: ConsoleLog[];
  network: NetworkLog[];
  errors: ErrorLog[];
  screenshots: string[];
  tracePath?: string;
}

export interface EvidenceManifest {
  meta: {
    generator: string;
    createdAt: string;
    executionTime: number;
  };
  environment: {
    browser: {
      name: string;
      version: string;
      viewport: { width: number; height: number };
      userAgent: string;
    };
    os: {
      platform: string;
      version: string;
      arch: string;
    };
    runtime: {
      node: string;
      playwright: string;
    };
  };
  execution: {
    status: string;
    failedAtStep?: number;
    totalSteps: number;
    screenshotCount: number;
    errorCount: number;
    isReproducible: boolean;
  };
}

export interface EvidencePackage {
  manifest: EvidenceManifest;
  steps: Step[];
  evidence: Evidence;
  stepsFilePath: string;
}
