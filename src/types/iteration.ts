// src/types/iteration.ts
export enum IterationStatus {
  SUCCESS = 'success',
  FAILED = 'failed',
  TIMEOUT = 'timeout',
  STUCK = 'stuck'
}

export interface IterationFeedback {
  screenshot?: string;
  error?: Error;
  console?: string[];
  network?: string[];
}

export interface IterationResult {
  iterationNumber: number;
  isReproduced: boolean;
  status: IterationStatus;
  feedback?: IterationFeedback;
  duration: number;
}

export type AdjustmentActionType =
  | 'edit-step'
  | 'manual-intervention'
  | 'mark-unreproducible'
  | 'abandon';

export interface AdjustmentAction {
  type: AdjustmentActionType;
  stepIndex?: number;
  newStep?: any;
  reason?: string;
}

export interface IterationContext {
  maxIterations: number;
  currentIteration: number;
  results: IterationResult[];
}
