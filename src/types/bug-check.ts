// src/types/bug-check.ts
import { BugReproductionStatus } from './step';

export interface BugCheckResult {
  status: BugReproductionStatus;
  evidence: {
    screenshot?: string;
    console?: string[];
    network?: string[];
    domSnapshot?: string;
  };
  reason: string;
  confidence: number; // 0-1
}

export interface BugCheckerConfig {
  autoDetect: boolean;
  customRules?: BugCheckRule[];
}

export interface BugCheckRule {
  name: string;
  check: (context: any) => Promise<BugCheckResult>;
}
