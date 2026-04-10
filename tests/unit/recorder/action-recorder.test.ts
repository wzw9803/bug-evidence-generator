// tests/unit/recorder/action-recorder.test.ts
import { describe, it, expect, vi } from 'vitest';
import { ActionRecorder } from '@/recorder/action-recorder';
import { SelectorBuilder } from '@/recorder/selector-builder';

describe('ActionRecorder', () => {
  it('should record click action', () => {
    const recorder = new ActionRecorder();
    const mockEvent = {
      type: 'click',
      target: {
        selector: '#button',
        tagName: 'BUTTON'
      }
    };

    recorder.record(mockEvent as any);
    const steps = recorder.getSteps();

    expect(steps).toHaveLength(1);
    expect(steps[0].action).toBe('click');
    expect(steps[0].selector).toBe('#button');
  });

  it('should record fill action', () => {
    const recorder = new ActionRecorder();
    const mockEvent = {
      type: 'input',
      target: {
        selector: '#username',
        tagName: 'INPUT',
        value: 'test@example.com'
      }
    };

    recorder.record(mockEvent as any);
    const steps = recorder.getSteps();

    expect(steps).toHaveLength(1);
    expect(steps[0].action).toBe('fill');
    expect(steps[0].value).toBe('test@example.com');
  });

  it('should clear recorded steps', () => {
    const recorder = new ActionRecorder();
    recorder.record({ type: 'click', target: { selector: '#btn' } } as any);

    recorder.clear();
    const steps = recorder.getSteps();

    expect(steps).toHaveLength(0);
  });

  it('should record change action as fill', () => {
    const recorder = new ActionRecorder();
    const mockEvent = {
      type: 'change',
      target: {
        selector: '#select',
        tagName: 'SELECT',
        value: 'option1'
      }
    };

    recorder.record(mockEvent as any);
    const steps = recorder.getSteps();

    expect(steps).toHaveLength(1);
    expect(steps[0].action).toBe('fill');
    expect(steps[0].value).toBe('option1');
  });

  it('should ignore unsupported action types', () => {
    const recorder = new ActionRecorder();
    const mockEvent = {
      type: 'keydown',
      target: {
        selector: '#input',
        tagName: 'INPUT'
      }
    };

    recorder.record(mockEvent as any);
    const steps = recorder.getSteps();

    expect(steps).toHaveLength(0);
  });

  it('should return a copy of steps array', () => {
    const recorder = new ActionRecorder();
    recorder.record({ type: 'click', target: { selector: '#btn' } } as any);

    const steps1 = recorder.getSteps();
    const steps2 = recorder.getSteps();

    expect(steps1).not.toBe(steps2);
    expect(steps1).toEqual(steps2);
  });
});

describe('SelectorBuilder', () => {
  it('should build selector from id', () => {
    const builder = new SelectorBuilder();
    const element = {
      id: 'submit-btn',
      tagName: 'BUTTON'
    };

    const selector = builder.build(element);
    expect(selector).toBe('#submit-btn');
  });

  it('should build selector from data-testid', () => {
    const builder = new SelectorBuilder();
    const element = {
      tagName: 'BUTTON',
      getAttribute: (name: string) => name === 'data-testid' ? 'submit' : null
    };

    const selector = builder.build(element);
    expect(selector).toBe('[data-testid="submit"]');
  });

  it('should build selector from className', () => {
    const builder = new SelectorBuilder();
    const element = {
      tagName: 'BUTTON',
      className: 'btn primary'
    };

    const selector = builder.build(element);
    expect(selector).toBe('button.btn');
  });

  it('should build selector from tagName when no id/class', () => {
    const builder = new SelectorBuilder();
    const element = {
      tagName: 'BUTTON',
      getAttribute: () => null
    };

    const selector = builder.build(element);
    expect(selector).toBe('button');
  });

  it('should prioritize id over data-testid', () => {
    const builder = new SelectorBuilder();
    const element = {
      id: 'my-button',
      tagName: 'BUTTON',
      getAttribute: (name: string) => name === 'data-testid' ? 'submit' : null
    };

    const selector = builder.build(element);
    expect(selector).toBe('#my-button');
  });

  it('should prioritize data-testid over class', () => {
    const builder = new SelectorBuilder();
    const element = {
      tagName: 'BUTTON',
      className: 'btn primary',
      getAttribute: (name: string) => name === 'data-testid' ? 'submit' : null
    };

    const selector = builder.build(element);
    expect(selector).toBe('[data-testid="submit"]');
  });

  it('should handle empty className', () => {
    const builder = new SelectorBuilder();
    const element = {
      tagName: 'BUTTON',
      className: '',
      getAttribute: () => null
    };

    const selector = builder.build(element);
    expect(selector).toBe('button');
  });

  it('should handle className with multiple spaces', () => {
    const builder = new SelectorBuilder();
    const element = {
      tagName: 'DIV',
      className: '  container   main  ',
      getAttribute: () => null
    };

    const selector = builder.build(element);
    expect(selector).toBe('div.container');
  });
});
