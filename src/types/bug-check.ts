// src/types/bug-check.ts
import { BugReproductionStatus, Step, StepResult } from './step';
import type { Evidence } from './evidence';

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

export interface BugCheckContext {
  step: Step;
  stepResult?: StepResult;
  evidence: Evidence;
  bugDescription: string;
  currentUrl?: string;
}

export interface BugCheckerConfig {
  autoDetect: boolean;
  customRules?: BugCheckRule[];
}

export interface BugCheckRule {
  name: string;
  check: (context: BugCheckContext) => Promise<BugCheckResult>;
}
