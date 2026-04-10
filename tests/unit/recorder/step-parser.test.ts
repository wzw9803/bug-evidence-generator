// tests/unit/recorder/step-parser.test.ts
import { describe, it, expect } from 'vitest';
import { StepParser } from '@/recorder/step-parser';
import path from 'path';

describe('StepParser', () => {
  const fixturesDir = path.join(__dirname, '../../fixtures');

  it('should parse YAML steps file', async () => {
    const parser = new StepParser();
    const stepFile = await parser.parseFile(path.join(fixturesDir, 'steps.yaml'));

    expect(stepFile.name).toBe('登录后个人中心显示空白');
    expect(stepFile.steps).toHaveLength(6);
    expect(stepFile.steps[0].action).toBe('goto');
    expect(stepFile.steps[1].action).toBe('fill');
  });

  it('should parse YAML string', () => {
    const yaml = `
name: "Test"
steps:
  - action: goto
    url: "https://example.com"
`;
    const parser = new StepParser();
    const stepFile = parser.parseYAML(yaml);

    expect(stepFile.name).toBe('Test');
    expect(stepFile.steps).toHaveLength(1);
  });

  it('should throw error for invalid step', () => {
    const yaml = `
steps:
  - action: invalid
`;
    const parser = new StepParser();
    expect(() => parser.parseYAML(yaml)).toThrow();
  });
});
