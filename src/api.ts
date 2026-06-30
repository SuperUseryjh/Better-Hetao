import { CONFIG } from './config.js';
import type { GMResponse, ProblemDetailResponse } from './types.js';
import { compareVersion, getAuthorization, getContestId, getProblemId, getVersionStatus, getZone, log, error } from './utils.js';
import { showToast } from './ui.js';

interface RemoteVersionMeta {
  version?: string;
  description?: string;
}

export function checkUpdate(): void {
  const currentVersion = GM_info.script.version;
  const status = getVersionStatus(currentVersion);
  const checkInterval = status === 'pub'
    ? CONFIG.PUB_UPDATE_INTERVAL_MS
    : CONFIG.PERVIEW_UPDATE_INTERVAL_MS;

  const lastCheck = GM_getValue<number>('lastUpdateCheck', 0);
  const now = Date.now();

  if (now - lastCheck <= checkInterval) {
    return;
  }

  const remoteUrl = `${CONFIG.UPDATE_BASE_URL}/${status}/version.json`;

  GM_xmlhttpRequest({
    method: 'GET',
    url: remoteUrl,
    onload: (response: GMResponse) => {
      if (response.status !== 200) {
        error('Failed to fetch remote version.json:', response.statusText);
        return;
      }

      log('Remote version.json response:', response.responseText);
      try {
        const data = JSON.parse(response.responseText) as RemoteVersionMeta;
        const remoteVersion = data.version;
        if (!remoteVersion) {
          error('Remote version.json has no version field.');
          return;
        }

        if (compareVersion(remoteVersion, currentVersion) > 0) {
          const downloadUrl = `${CONFIG.UPDATE_BASE_URL}/${status}/script.user.js`;
          const description = data.description || '';
          GM_notification({
            title: 'Better Hetao 更新可用',
            text: `新版本 ${remoteVersion} 已发布\n${description}`,
            onclick: () => window.open(downloadUrl, '_blank'),
          });
        }
      } catch (e) {
        error('Failed to parse remote version.json:', e);
      }
      GM_setValue('lastUpdateCheck', now);
    },
    onerror: (err) => {
      error('Error fetching remote version.json:', err);
    },
  });
}

async function requestProblemDetail(url: string, headers: Record<string, string>): Promise<ProblemDetailResponse> {
  // 优先使用 fetch + credentials: 'include'，让浏览器自动带上 HttpOnly cookie
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers,
      credentials: 'include',
    });
    const text = await res.text();
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}\n${text}`);
    }
    return JSON.parse(text) as ProblemDetailResponse;
  } catch (fetchErr) {
    log('Fetch failed, falling back to GM_xmlhttpRequest:', fetchErr);
  }

  // fallback：使用 GM_xmlhttpRequest
  const response = await new Promise<GMResponse>((resolve, reject) => {
    GM_xmlhttpRequest({
      method: 'GET',
      url,
      headers,
      anonymous: false,
      onload: (response) => resolve(response),
      onerror: (error) => reject(error),
    });
  });

  if (response.status !== 200) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}\n${response.responseText}`);
  }
  return JSON.parse(response.responseText) as ProblemDetailResponse;
}

export async function copyMarkdown(): Promise<void> {
  const pid = getProblemId();
  const cid = getContestId();
  if (!pid) {
    showToast('无法获取题目ID！');
    return;
  }

  const zone = getZone();
  const cidParam = cid ? `&cid=${encodeURIComponent(cid)}` : '';
  const apiUrl = cid ? CONFIG.CONTEST_PROBLEM_DETAIL_API : CONFIG.PROBLEM_DETAIL_API;
  const url = `${apiUrl}?problemId=${encodeURIComponent(pid)}${cidParam}`;
  const auth = getAuthorization();
  const headers: Record<string, string> = {
    'hetao-oj-zone': zone,
  };
  if (auth) {
    headers.authorization = auth;
  }

  try {
    const data = await requestProblemDetail(url, headers);
    if (data.errCode === 0 && data.data?.problemBaseVO.content) {
      await navigator.clipboard.writeText(data.data.problemBaseVO.content);
      showToast('题面markdown已复制到剪贴板！');
    } else {
      error('Failed to get markdown content:', data);
      showToast(`获取题面失败！\n错误码: ${data.errCode}\n错误信息: ${data.errMsg || '未知错误'}`, 5000);
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    error('Error copying markdown:', err);
    showToast(`获取题面失败！\n错误详情: ${message}`, 5000);
  }
}
