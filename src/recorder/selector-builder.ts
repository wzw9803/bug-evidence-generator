// src/recorder/selector-builder.ts
import type { Locator } from 'playwright';

export class SelectorBuilder {
  build(element: any): string {
    // 优先级：id > data-testid > class > tag
    if (element.id) {
      return `#${element.id}`;
    }

    if (element.getAttribute) {
      const testId = element.getAttribute('data-testid');
      if (testId) {
        return `[data-testid="${testId}"]`;
      }
    }

    if (element.className && typeof element.className === 'string') {
      const classes = element.className.trim().split(/\s+/);
      if (classes.length > 0 && classes[0]) {
        return `${element.tagName.toLowerCase()}.${classes[0]}`;
      }
    }

    return element.tagName.toLowerCase();
  }

  async buildFromLocator(locator: Locator): Promise<string> {
    const element = await locator.elementHandle();
    if (!element) {
      return '';
    }

    const selector = await element.evaluate((el: any) => {
      if (el.id) return `#${el.id}`;

      const testId = el.getAttribute('data-testid');
      if (testId) return `[data-testid="${testId}"]`;

      if (el.className && typeof el.className === 'string') {
        const classes = el.className.trim().split(/\s+/);
        if (classes.length > 0 && classes[0]) {
          return `${el.tagName.toLowerCase()}.${classes[0]}`;
        }
      }

      return el.tagName.toLowerCase();
    });

    return selector;
  }
}
