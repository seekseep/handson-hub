import type { APIRoute } from 'astro';
import { ADSENSE_CLIENT } from '@handson-hub/shared/config';
// AdSense の ads.txt。ADSENSE_CLIENT（ca-pub-XXXX）が決まるまでは空にしておく。
export const GET: APIRoute = () =>
  new Response(ADSENSE_CLIENT ? `google.com, ${ADSENSE_CLIENT.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n` : '');
