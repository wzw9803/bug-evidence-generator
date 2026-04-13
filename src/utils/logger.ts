// src/utils/logger.ts
import chalk from 'chalk';

export class Logger {
  private prefix = chalk.blue('[Evidence]');

  info(message: string) {
    console.log(`${this.prefix} ${chalk.green('✓')} ${message}`);
  }

  error(message: string) {
    console.error(`${this.prefix} ${chalk.red('✗')} ${message}`);
  }

  warn(message: string) {
    console.warn(`${this.prefix} ${chalk.yellow('⚠')} ${message}`);
  }

  debug(message: string) {
    console.log(`${this.prefix} ${chalk.gray('⋯')} ${message}`);
  }

  step(stepNumber: number, message: string) {
    console.log(`${this.prefix} ${chalk.cyan(`Step ${stepNumber}:`)} ${message}`);
  }

  success(message: string) {
    console.log(`${this.prefix} ${chalk.green('✓')} ${message}`);
  }
}

export const logger = new Logger();
