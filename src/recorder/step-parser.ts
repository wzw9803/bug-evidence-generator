// src/recorder/step-parser.ts
import yaml from 'js-yaml';
import { FileUtil } from '@/utils/file';
import type { StepFile, Step } from '@/types';

export class StepParser {
  async parseFile(filePath: string): Promise<StepFile> {
    const content = await FileUtil.read(filePath);
    return this.parseYAML(content);
  }

  parseYAML(yamlContent: string): StepFile {
    const data = yaml.load(yamlContent) as any;
    return this.validate(data);
  }

  private validate(data: any): StepFile {
    if (!data.steps || !Array.isArray(data.steps)) {
      throw new Error('Invalid step file: missing steps array');
    }

    const stepFile: StepFile = {
      name: data.name || 'Untitled',
      description: data.description,
      steps: []
    };

    for (const step of data.steps) {
      stepFile.steps.push(this.validateStep(step));
    }

    return stepFile;
  }

  private validateStep(step: any): Step {
    if (!step.action) {
      throw new Error('Step missing action field');
    }

    const validActions = ['goto', 'click', 'fill', 'scroll', 'hover', 'screenshot', 'assert'];
    if (!validActions.includes(step.action)) {
      throw new Error(`Invalid action: ${step.action}`);
    }

    // 基础验证，具体验证在每个 action 中
    return step as Step;
  }
}
