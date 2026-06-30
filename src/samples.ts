import type { SampleCase } from './types.js';
import { log, error } from './utils.js';

export function extractSamples(): SampleCase[] {
  log('Extracting samples from page...');
  const samples: SampleCase[] = [];
  const containers = document.querySelectorAll('.hetao-inout-container');

  containers.forEach((container, index) => {
    let input = container.querySelector(`.language-input${index + 1} .md-editor-code-block`);
    let output = container.querySelector(`.language-output${index + 1} .md-editor-code-block`);

    if (!input || !output) {
      log(`Failed to get sample by finding language-input, trying to get any codeblocks...`);
      const items = container.querySelectorAll('.hetao-inout-item');
      if (items.length >= 2) {
        input = items[0].querySelector('.md-editor-code-block');
        output = items[1].querySelector('.md-editor-code-block');
      }
    }

    if (input && output) {
      const sample: SampleCase = {
        input: input.textContent?.trim() ?? '',
        output: output.textContent?.trim() ?? '',
      };
      samples.push(sample);
      log(`Got sample ${index + 1}:`, sample);
    }
  });

  return samples;
}
