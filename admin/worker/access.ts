// Cloudflare Access の確認。admin.handsondo.dev は Access のアプリにしてあり、通った人のリクエストには
// Access が署名したトークン（Cf-Access-Jwt-Assertion ヘッダー）が付く。ここではその署名・宛先（AUD）・期限を確かめる。
// Access を通らずに Worker へ来る道（workers.dev など）はふさいであるが、念のためトークンが無ければ断る。
// https://developers.cloudflare.com/cloudflare-one/identity/authorization-cookie/validating-json/
import type { Env } from './env';

export interface AccessUser {
  email: string;
}

interface Jwk extends JsonWebKey {
  kid: string;
}

const enc = new TextEncoder();
const b64urlToBytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const b64urlToJson = <T>(s: string): T => JSON.parse(new TextDecoder().decode(b64urlToBytes(s)));

// 公開鍵は Access が時々入れ替えるので、Worker の中で 1 時間だけ持つ
let keys: { at: number; team: string; list: Jwk[] } | null = null;
async function accessKeys(team: string, refresh = false): Promise<Jwk[]> {
  if (!refresh && keys && keys.team === team && Date.now() - keys.at < 60 * 60 * 1000) return keys.list;
  const res = await fetch(`https://${team}/cdn-cgi/access/certs`);
  if (!res.ok) throw new Error(`Access certs: HTTP ${res.status}`);
  const list = ((await res.json()) as { keys: Jwk[] }).keys;
  keys = { at: Date.now(), team, list };
  return list;
}

/** Access を通ってきたリクエストなら、その人のメールアドレス。そうでなければ null */
export async function accessUser(req: Request, env: Env): Promise<AccessUser | null> {
  const url = new URL(req.url);
  // 手元（vite の dev サーバー）には Access が無い。localhost からだけ、ACCESS_DEV_EMAIL の人として通す
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
    return env.ACCESS_DEV_EMAIL ? { email: env.ACCESS_DEV_EMAIL } : null;
  }
  const token = req.headers.get('Cf-Access-Jwt-Assertion');
  if (!token || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return null;
  const [h, p, s] = token.split('.');
  if (!h || !p || !s) return null;
  try {
    const header = b64urlToJson<{ alg: string; kid: string }>(h);
    if (header.alg !== 'RS256') return null;
    let jwk = (await accessKeys(env.ACCESS_TEAM_DOMAIN)).find((k) => k.kid === header.kid);
    if (!jwk) jwk = (await accessKeys(env.ACCESS_TEAM_DOMAIN, true)).find((k) => k.kid === header.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlToBytes(s), enc.encode(`${h}.${p}`));
    if (!ok) return null;
    const claims = b64urlToJson<{ aud: string | string[]; iss: string; exp: number; nbf?: number; email?: string }>(p);
    const now = Math.floor(Date.now() / 1000);
    const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (!aud.includes(env.ACCESS_AUD)) return null;
    if (claims.iss !== `https://${env.ACCESS_TEAM_DOMAIN}`) return null;
    if (claims.exp < now || (claims.nbf && claims.nbf > now + 60)) return null;
    if (!claims.email) return null;
    return { email: claims.email.toLowerCase() };
  } catch (e) {
    console.error(e);
    return null;
  }
}
