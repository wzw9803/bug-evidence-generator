// src/output/package-builder.ts
import type { Evidence, Step, EvidenceManifest } from '@/types';
import { FileUtil } from '@/utils/file';
import { EnvironmentUtil } from '@/utils/environment';
import path from 'path';
import yaml from 'js-yaml';

export interface BuildOptions {
  name: string;
  description?: string;
  steps: Step[];
  evidence: Evidence;
}

export class PackageBuilder {
  async build(outputDir: string, options: BuildOptions): Promise<string> {
    const timestamp = Date.now();
    const packageDir = path.join(outputDir, `evidence-pack-${timestamp}`);

    // 创建目录结构
    await this.createDirectoryStructure(packageDir);

    // 生成 manifest
    const manifest = await this.generateManifest(options);
    await FileUtil.writeJSON(
      path.join(packageDir, 'manifest.json'),
      manifest
    );

    // 保存 steps
    await FileUtil.write(
      path.join(packageDir, 'steps.yaml'),
      this.generateStepsYaml(options.steps)
    );

    // 保存证据文件
    await this.saveEvidence(packageDir, options.evidence);

    return packageDir;
  }

  private async createDirectoryStructure(baseDir: string): Promise<void> {
    const dirs = [
      'videos',
      'screenshots',
      'logs',
      'dom-snapshots',
      'dom-diff'
    ];

    for (const dir of dirs) {
      await FileUtil.ensureDir(path.join(baseDir, dir));
    }
  }

  private async generateManifest(
    options: BuildOptions
  ): Promise<EvidenceManifest> {
    const env = await EnvironmentUtil.collect();

    return {
      meta: {
        generator: 'bug-evidence-generator@0.2.0',
        createdAt: new Date().toISOString(),
        executionTime: 0
      },
      environment: {
        browser: env.browser,
        os: env.os,
        runtime: {
          node: env.runtime.node,
          playwright: '1.42.0' // 从 package.json 获取
        }
      },
      execution: {
        status: 'pending',
        totalSteps: options.steps.length,
        screenshotCount: options.evidence.screenshots.length,
        errorCount: options.evidence.errors.length,
        isReproducible: false
      }
    };
  }

  private generateStepsYaml(steps: Step[]): string {
    return yaml.dump({ steps });
  }

  private async saveEvidence(
    packageDir: string,
    evidence: Evidence
  ): Promise<void> {
    // 保存 console logs
    if (evidence.console.length > 0) {
      await FileUtil.writeJSON(
        path.join(packageDir, 'logs/console.json'),
        evidence.console
      );
    }

    // 保存 network logs
    if (evidence.network.length > 0) {
      await FileUtil.writeJSON(
        path.join(packageDir, 'logs/network.json'),
        evidence.network
      );
    }

    // 保存 errors
    if (evidence.errors.length > 0) {
      await FileUtil.writeJSON(
        path.join(packageDir, 'logs/errors.json'),
        evidence.errors
      );
    }
  }
}
