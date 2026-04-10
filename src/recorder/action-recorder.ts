// src/recorder/action-recorder.ts
import type { Step } from '@/types';

export interface RecordedAction {
  type: string;
  target?: {
    selector: string;
    tagName?: string;
    value?: string;
  };
}

export class ActionRecorder {
  private steps: Step[] = [];

  record(action: RecordedAction): void {
    const step = this.convertToStep(action);
    if (step) {
      this.steps.push(step);
    }
  }

  private convertToStep(action: RecordedAction): Step | null {
    switch (action.type) {
      case 'click':
        return {
          action: 'click',
          selector: action.target?.selector || ''
        };

      case 'input':
      case 'change':
        return {
          action: 'fill',
          selector: action.target?.selector || '',
          value: action.target?.value || ''
        };

      case 'keydown':
        // 可以扩展为键盘操作
        return null;

      default:
        return null;
    }
  }

  getSteps(): Step[] {
    return [...this.steps];
  }

  clear(): void {
    this.steps = [];
  }
}
