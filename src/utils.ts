import { CONFIG } from './config.js';

export function log(...args: unknown[]): void {
  console.log(CONFIG.LOG_PREFIX, ...args);
}

export function error(...args: unknown[]): void {
  console.error(CONFIG.LOG_PREFIX, ...args);
}

export function compareVersion(v1: string, v2: string): number {
  const parts1 = v1.split('.');
  const parts2 = v2.split('.');
  for (let i = 0; i < 3; i++) {
    const num1 = parseInt(parts1[i] || '0', 10);
    const num2 = parseInt(parts2[i] || '0', 10);
    if (num1 > num2) return 1;
    if (num1 < num2) return -1;
  }
  return 0;
}

export type VersionStatus = 'pub' | 'perview';

export function getVersionStatus(version: string): VersionStatus {
  return /^\d+\.\d+\.\d+$/.test(version) ? 'pub' : 'perview';
}

export function waitElement(
  selector: string,
  callback: (element: Element) => void,
  cntLimit = 50
): void {
  let cnt = 0;
  const checkElement = () => {
    cnt++;
    const element = document.querySelector(selector);
    if (element) {
      callback(element);
      return;
    }
    if (cnt < cntLimit) {
      setTimeout(checkElement, 200);
    }
  };
  checkElement();
}

export function getProblemId(): string | null {
  const url = new URL(window.location.href);
  return url.searchParams.get('pid');
}

export function getContestId(): string | null {
  const url = new URL(window.location.href);
  return url.searchParams.get('cid');
}

export function getZone(): 'cpp' | 'python' {
  return window.location.href.includes('/cpp/') ? 'cpp' : 'python';
}

export function getAuthorization(): string {
  const manual = GM_getValue<string>('authorization', '');
  if (manual) return manual;

  const ls = localStorage.getItem('authorization');
  if (ls) return ls;

  const ss = sessionStorage.getItem('authorization');
  if (ss) return ss;

  const cookieRow = document.cookie
    .split('; ')
    .find((row) => row.startsWith('authorization='));
  if (cookieRow) return cookieRow.split('=')[1];

  return '';
}

export function isProblemDetailPage(): boolean {
  const url = new URL(window.location.href);
  return url.searchParams.has('pid');
}

export function getTitleElement(): Element | null {
  // 线上为 h3.text-xl，保存的静态页为 h1.text-xl
  return document.querySelector('h1.text-xl, h3.text-xl');
}
