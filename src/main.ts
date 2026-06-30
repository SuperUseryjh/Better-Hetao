import { checkUpdate, copyMarkdown } from './api.js';
import { initAuthInterceptor } from './authInterceptor.js';
import { sendToCPH } from './cph.js';
import { extractSamples } from './samples.js';
import { createButton, createSettingsElements, injectStyles } from './ui.js';
import { error, getTitleElement, isProblemDetailPage, log, waitElement } from './utils.js';

initAuthInterceptor();

function insertButtons(): void {
  if (!isProblemDetailPage()) {
    return;
  }

  waitElement('h1.text-xl, h3.text-xl', (target) => {
    if (target.querySelector('.cph-button')) {
      return;
    }

    const titleSpans = target.querySelectorAll('span');
    if (titleSpans.length < 2) {
      error('Failed to find title spans.');
      return;
    }

    const buttonWrapper = document.createElement('div');
    buttonWrapper.style.display = 'inline-flex';
    buttonWrapper.style.alignItems = 'center';
    buttonWrapper.style.marginLeft = '12px';
    buttonWrapper.appendChild(createButton('发送到 CPH', 'blue', sendToCPH));
    buttonWrapper.appendChild(createButton('复制题面', 'green', copyMarkdown));
    target.appendChild(buttonWrapper);
    log('Buttons inserted successfully.');
  });
}

function main(): void {
  checkUpdate();
  log('Script initialization started.');

  injectStyles();
  log('Button style added.');

  insertButtons();

  let lastUrl = location.href;
  new MutationObserver(() => {
    const url = location.href;
    if (url !== lastUrl) {
      lastUrl = url;
      insertButtons();
    }
  }).observe(document, { subtree: true, childList: true });

  window.addEventListener('load', () => {
    createSettingsElements();
  });
}

main();

// 注意：extractSamples 目前只在 cph.ts 内部使用，但保留导出以便测试或后续扩展
export { extractSamples };
