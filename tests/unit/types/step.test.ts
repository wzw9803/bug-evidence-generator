// tests/unit/types/step.test.ts
import { describe, it, expect } from 'vitest';
import type { Step, GotoStep, ClickStep, FillStep } from '@/types/step';

describe('Step Types', () => {
  it('should accept valid goto step', () => {
    const step: GotoStep = {
      action: 'goto',
      url: 'https://example.com',
      description: '导航到首页'
    };
    expect(step.action).toBe('goto');
    expect(step.url).toBe('https://example.com');
  });

  it('should accept valid click step', () => {
    const step: ClickStep = {
      action: 'click',
      selector: '#button',
      description: '点击按钮',
      waitFor: 'navigation'
    };
    expect(step.action).toBe('click');
    expect(step.selector).toBe('#button');
  });

  it('should accept valid fill step', () => {
    const step: FillStep = {
      action: 'fill',
      selector: '#input',
      value: 'test@example.com',
      description: '输入邮箱'
    };
    expect(step.action).toBe('fill');
    expect(step.value).toBe('test@example.com');
  });
});
