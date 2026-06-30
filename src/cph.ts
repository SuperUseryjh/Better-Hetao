import { CONFIG } from './config.js';
import type { GMResponse } from './types.js';
import { extractSamples } from './samples.js';
import { showToast } from './ui.js';
import { error, getTitleElement } from './utils.js';

export function sendToCPH(): void {
  const titleEl = getTitleElement();
  const spans = titleEl?.querySelectorAll('span') ?? [];
  const pid = spans.length > 0 ? spans[0].textContent?.trim() ?? '' : '';
  const title = spans.length > 1 ? spans[1].textContent?.trim() ?? '未知题目' : '未知题目';
  const fullTitle = `${pid}-${title}`;

  const samples = extractSamples();
  if (!samples.length) {
    showToast('未找到样例！');
    error('No samples found.');
    return;
  }

  const payload = {
    name: fullTitle,
    group: 'Hetao OJ',
    url: window.location.href,
    tests: samples,
  };

  GM_xmlhttpRequest({
    method: 'POST',
    url: CONFIG.CPH_HOST,
    headers: {
      'Content-Type': 'application/json',
    },
    data: JSON.stringify(payload),
    onload: (response: GMResponse) => {
      if (response.status === 200) {
        showToast('样例已发送到 CPH！');
        log('Samples sent to CPH successfully.');
      } else {
        error('Failed to send samples to CPH.');
      }
    },
    onerror: (err) => {
      showToast('发送失败，请确保 CPH 正在运行！');
      error('Error sending samples to CPH:', err);
    },
  });
}

// 辅助函数：在 cph.ts 内部也需要 log，这里直接内联定义
function log(...args: unknown[]): void {
  console.log(CONFIG.LOG_PREFIX, ...args);
}
