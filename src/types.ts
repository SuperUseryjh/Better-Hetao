// GM API 类型声明（Tampermonkey / Greasemonkey）

export interface GMResponse {
  status: number;
  statusText: string;
  responseText: string;
  responseHeaders: string;
  finalUrl: string;
}

export interface GMRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  url: string;
  headers?: Record<string, string>;
  data?: string;
  anonymous?: boolean;
  onload?: (response: GMResponse) => void;
  onerror?: (error: unknown) => void;
}

export interface GMNotificationOptions {
  title?: string;
  text?: string;
  image?: string;
  onclick?: () => void;
}

export interface GMInfo {
  script: {
    name: string;
    namespace: string;
    version: string;
    description: string;
    author: string;
    match?: string[];
    grant?: string[];
    connect?: string[];
    updateURL?: string;
    downloadURL?: string;
    [key: string]: unknown;
  };
  version: string;
  [key: string]: unknown;
}

declare global {
  function GM_xmlhttpRequest(options: GMRequestOptions): void;
  function GM_getValue<T = string>(key: string, defaultValue?: T): T;
  function GM_setValue<T = string>(key: string, value: T): void;
  function GM_notification(options: GMNotificationOptions): void;
  const GM_info: GMInfo;
}

// 业务数据结构

export interface SampleCase {
  input: string;
  output: string;
}

export interface UpdateInfo {
  latestVersion: string;
  description: string;
  url: string;
  isForce: string;
}

export interface ProblemBaseVO {
  content?: string;
}

export interface ProblemDetailData {
  problemBaseVO: ProblemBaseVO;
}

export interface ProblemDetailResponse {
  errCode: number;
  errMsg?: string;
  data?: ProblemDetailData;
}

export interface CphPayload {
  name: string;
  group: string;
  url: string;
  tests: SampleCase[];
}
