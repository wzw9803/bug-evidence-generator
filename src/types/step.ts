// src/types/step.ts
export enum StepStatus {
  SUCCESS = 'success',
  PARTIAL = 'partial',
  FAILED = 'failed',
  TIMEOUT = 'timeout',
  STUCK = 'stuck'
}

export enum BugReproductionStatus {
  REPRODUCED = 'reproduced',
  NOT_REPRODUCED = 'not-reproduced',
  UNCERTAIN = 'uncertain',
  FAILED_TO_EXECUTE = 'failed-to-execute'
}

export interface BaseStep {
  action: string;
  description?: string;
  timeout?: number;
}

export interface GotoStep extends BaseStep {
  action: 'goto';
  url: string;
}

export interface ClickStep extends BaseStep {
  action: 'click';
  selector: string;
  waitFor?: 'navigation' | 'selector' | 'none';
  waitForSelector?: string;
}

export interface FillStep extends BaseStep {
  action: 'fill';
  selector: string;
  value: string;
}

export interface ScrollStep extends BaseStep {
  action: 'scroll';
  selector?: string;
  x?: number;
  y?: number;
}

export interface HoverStep extends BaseStep {
  action: 'hover';
  selector: string;
}

export interface ScreenshotStep extends BaseStep {
  action: 'screenshot';
  capturePoint?: 'before-action' | 'after-action';
}

export interface AssertStep extends BaseStep {
  action: 'assert';
  type: 'exists' | 'not-exists' | 'visible' | 'text';
  selector: string;
  value?: string;
}

export type Step =
  | GotoStep
  | ClickStep
  | FillStep
  | ScrollStep
  | HoverStep
  | ScreenshotStep
  | AssertStep;

export interface StepResult {
  step: Step;
  status: StepStatus;
  error?: Error;
  screenshot?: string;
  duration: number;
}

export interface StepFile {
  name: string;
  description?: string;
  steps: Step[];
}
