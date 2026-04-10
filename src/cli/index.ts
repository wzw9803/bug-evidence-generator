#!/usr/bin/env node
import { Command } from 'commander';
import { initCommand } from './init';
import { recordCommand } from './record';
import { runCommand } from './run';

const program = new Command();

program
  .name('evidence')
  .description('Bug Evidence Generator - 将 Bug 转化为可复现、可验证、可分享的证据包')
  .version('0.1.0');

program
  .command('init')
  .argument('[name]', '项目名称', 'my-bug-reports')
  .description('初始化项目')
  .action(initCommand);

program
  .command('record')
  .requiredOption('--url <url>', '起始 URL')
  .option('--output <path>', '输出路径', './evidence-packages')
  .description('录制浏览器操作')
  .action(recordCommand);

program
  .command('run')
  .requiredOption('--steps <file>', '步骤文件路径')
  .requiredOption('--url <url>', '起始 URL')
  .option('--output <path>', '输出路径', './evidence-packages')
  .description('执行步骤并收集证据')
  .action(runCommand);

program.parse();
