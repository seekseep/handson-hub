import { cloudflare } from '@cloudflare/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // 手元の D1 は学習者サイト（ルートの wrangler dev）と同じ置き場を使う。ログイン・データが共有される
    cloudflare({ persistState: { path: '../.wrangler/state' } }),
  ],
  server: { port: 5174, strictPort: true },
});
