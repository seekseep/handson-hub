// お問い合わせ（POST /api/contact）。横山企画のサイト（yokoyamakikaku.work）のフォームと同じ仕組み:
// Cloudflare Turnstile でスパムを確かめ、Resend で info@yokoyamakikaku.work にメールで届ける。
// 返す JSON も向こうと同じ（{ ok: true } / { ok: false, error: 'invalid_input' | 'turnstile_failed' | 'mail_failed' | ... }）。
import type { Env } from './env';

const TO_ADDRESS = 'info@yokoyamakikaku.work';
// Resend で認証済みの yokoyamakikaku.work から送る（差出人名でハンズ音頭からと分かるようにする）
const FROM_ADDRESS = 'ハンズ音頭 お問い合わせフォーム <noreply@yokoyamakikaku.work>';

interface ContactInput {
  name: string;
  email: string;
  company?: string;
  message: string;
  turnstileToken: string;
}

const json = (status: number, body: unknown) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** 向こうの contactSchema（zod）と同じ決まり。名前 100・メール 200・会社 200・本文 5000 文字まで */
function parse(raw: unknown): ContactInput | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  const name = str(r.name);
  const email = str(r.email);
  const company = str(r.company);
  const message = str(r.message);
  const turnstileToken = typeof r.turnstileToken === 'string' ? r.turnstileToken : '';
  if (!name || name.length > 100) return null;
  if (!EMAIL_RE.test(email) || email.length > 200) return null;
  if (company.length > 200) return null;
  if (!message || message.length > 5000) return null;
  if (!turnstileToken) return null;
  return { name, email, company: company || undefined, message, turnstileToken };
}

async function verifyTurnstile(secret: string, token: string, remoteIp: string | null): Promise<boolean> {
  const params = new URLSearchParams({ secret, response: token });
  if (remoteIp) params.set('remoteip', remoteIp);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: params });
  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return data.success === true;
}

async function sendMail(apiKey: string, p: ContactInput, site: string): Promise<boolean> {
  const receivedAt = new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
  }).format(new Date());
  const text = [
    `送信元: ハンズ音頭（${site}）`,
    `日時: ${receivedAt}`,
    `お名前: ${p.name}`,
    `メール: ${p.email}`,
    `会社名: ${p.company ?? '(未入力)'}`,
    '',
    p.message,
  ].join('\n');
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: FROM_ADDRESS,
      to: [TO_ADDRESS],
      reply_to: p.email,
      subject: `[ハンズ音頭 お問い合わせ] ${p.name} 様より`,
      text,
    }),
  });
  return res.ok;
}

export async function handleContact(req: Request, env: Env): Promise<Response> {
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405, headers: { allow: 'POST' } });
  if (!req.headers.get('content-type')?.includes('application/json')) return json(415, { ok: false, error: 'unsupported_media_type' });
  // シークレットがまだ入っていないあいだは受け付けない（ページ側は横山企画のフォームへ案内する）
  if (!env.TURNSTILE_SECRET_KEY || !env.RESEND_API_KEY) return json(503, { ok: false, error: 'not_configured' });

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return json(400, { ok: false, error: 'invalid_json' });
  }
  const input = parse(raw);
  if (!input) return json(400, { ok: false, error: 'invalid_input' });

  if (!(await verifyTurnstile(env.TURNSTILE_SECRET_KEY, input.turnstileToken, req.headers.get('cf-connecting-ip')))) {
    return json(400, { ok: false, error: 'turnstile_failed' });
  }
  if (!(await sendMail(env.RESEND_API_KEY, input, env.HUB_SITE))) return json(502, { ok: false, error: 'mail_failed' });
  return json(200, { ok: true });
}
