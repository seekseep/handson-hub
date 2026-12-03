import type { AuthEnv } from '@handsondo/auth';

export interface Env extends AuthEnv {
  /** 画面（vite build の dist/）。API 以外はここから返す */
  ASSETS: Fetcher;
}
