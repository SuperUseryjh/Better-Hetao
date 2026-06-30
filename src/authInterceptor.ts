import { log } from './utils.js';

const AUTH_EVENT_TYPE = 'better-hetao:auth';

export function initAuthInterceptor(): void {
  const script = document.createElement('script');
  script.textContent = `
    (function () {
      const AUTH_EVENT_TYPE = '${AUTH_EVENT_TYPE}';

      function reportAuth(token) {
        if (!token) return;
        document.dispatchEvent(new CustomEvent(AUTH_EVENT_TYPE, { detail: token }));
      }

      function extractAuthFromHeaders(headers) {
        if (!headers) return null;
        if (headers instanceof Headers) return headers.get('authorization');
        if (Array.isArray(headers)) {
          const item = headers.find(h => Array.isArray(h) && h[0].toLowerCase() === 'authorization');
          return item ? item[1] : null;
        }
        if (typeof headers === 'object') {
          for (const key of Object.keys(headers)) {
            if (key.toLowerCase() === 'authorization') return headers[key];
          }
        }
        return null;
      }

      const originalFetch = window.fetch;
      window.fetch = async function (...args) {
        try {
          const [input, init] = args;
          const url = typeof input === 'string'
            ? input
            : input.url || input.href || String(input);
          if (typeof url === 'string' && url.includes('api.htoj.com.cn')) {
            reportAuth(extractAuthFromHeaders(init && init.headers));
          }
        } catch (e) {
          // ignore
        }
        return originalFetch.apply(this, args);
      };

      const originalOpen = XMLHttpRequest.prototype.open;
      const originalSetRequestHeader = XMLHttpRequest.prototype.setRequestHeader;
      XMLHttpRequest.prototype.open = function (method, url, ...rest) {
        try {
          this._bhUrl = String(url);
        } catch (e) {
          // ignore
        }
        return originalOpen.call(this, method, url, ...rest);
      };
      XMLHttpRequest.prototype.setRequestHeader = function (header, value) {
        try {
          if (
            typeof header === 'string' &&
            header.toLowerCase() === 'authorization' &&
            typeof this._bhUrl === 'string' &&
            this._bhUrl.includes('api.htoj.com.cn')
          ) {
            reportAuth(value);
          }
        } catch (e) {
          // ignore
        }
        return originalSetRequestHeader.call(this, header, value);
      };
    })();
  `;

  const parent = document.head || document.documentElement;
  if (parent) {
    parent.appendChild(script);
    parent.removeChild(script);
    log('Auth interceptor injected.');
  }

  document.addEventListener(AUTH_EVENT_TYPE, (e: Event) => {
    const token = (e as CustomEvent).detail as string | undefined;
    if (token) {
      GM_setValue('authorization', token);
      log('Authorization token captured from page request.');
    }
  });
}
