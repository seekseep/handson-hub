// 各ハンズオンのページに読み込む学習機能（packages/shared/hub.mjs の hubHead が差し込む）。
// ページの HTML はログインしていてもいなくても同じで、ここでログインしている人にだけ表示を足す:
//   - 開いたページを「見た」と記録する（POST /api/progress。Worker が D1 に書く）
//   - サイドバーの見たページに ✓ を付ける
//   - ページの下にメモ欄（本人だけが見られる。入力が止まって 1 秒で保存）
//   - ヘッダーの検索の枠（HubProgress.astro）に進み具合。ログインしていなければログインへの案内
// ちらつかないよう、ヘッダーの進み具合とサイドバーの ✓ は前回の結果を localStorage（handsondo-learn:<slug>）に
// 覚えておき、描画の前に出す（HubProgress.astro と hub.mjs の head のスクリプト）。ここでは最新の結果で置き換えて保存する。
(() => {
  const path = location.pathname.replace(/index\.html$/, '').replace(/([^/])$/, '$1/');
  const slug = path.split('/')[1];
  if (!slug) return;

  const css = `
  [data-hub-viewed]::after{content:"✓";margin-left:.4em;color:var(--sl-color-green,#16a34a);font-size:.85em}
  .hub-box{margin:2.5rem 0 1rem;padding:1rem 1.25rem;border:1px solid var(--sl-color-gray-5,#ddd);border-radius:.5rem}
  .hub-box h2{font-size:var(--sl-text-lg,1.1rem);margin:0 0 .5rem}
  .hub-box textarea{width:100%;min-height:7rem;padding:.6rem;border:1px solid var(--sl-color-gray-5,#ccc);border-radius:.4rem;background:var(--sl-color-black,#fff);color:var(--sl-color-white,#111);font:inherit;resize:vertical}
  .hub-done{display:flex;gap:16px;align-items:center}
  .hub-done img{width:84px;height:auto;flex:none}
  .hub-done p{margin:0}.hub-done .hub-links{display:flex;flex-wrap:wrap;gap:1rem;margin-top:.5rem}
  .hub-muted{color:var(--sl-color-gray-3,#666);font-size:var(--sl-text-sm,.875rem)}`;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const el = (tag, attrs = {}, text) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text != null) e.textContent = text;
    return e;
  };
  const content = () => document.querySelector('.sl-markdown-content') || document.querySelector('main');
  const sidebarLinks = () => [...document.querySelectorAll('#starlight__sidebar a[href], nav.sidebar a[href]')];
  const titleOf = (p) => sidebarLinks().find((a) => new URL(a.href).pathname === p)?.textContent.trim() || p;

  function noteBox(note) {
    const box = el('section', { class: 'hub-box', id: 'hub-note' });
    box.append(el('h2', {}, 'メモ'));
    const ta = el('textarea', { placeholder: 'このページのメモ（自分だけが見られます）', 'aria-label': 'このページのメモ' });
    ta.value = note?.body ?? '';
    const status = el('p', { class: 'hub-muted' }, note ? `保存済み（${note.updated_at.slice(0, 10)}）` : '');
    let timer;
    ta.addEventListener('input', () => {
      status.textContent = '入力中…';
      clearTimeout(timer);
      timer = setTimeout(async () => {
        const res = await fetch('/api/notes', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ path, body: ta.value }),
        }).catch(() => null);
        status.textContent = res?.ok ? '保存しました' : '保存できませんでした（ログインし直してください）';
      }, 1000);
    });
    box.append(ta, status);
    return box;
  }

  // 初めて全ページを見たときに 1 回だけ出すお知らせ。タヌキ（brand/mascot/README.md の learn-complete）を添える
  function doneBox() {
    const box = el('section', { class: 'hub-box hub-done', id: 'hub-done', role: 'status' });
    box.append(el('img', { src: '/mascot/front-192.webp', alt: '', width: '84', decoding: 'async' }));
    const body = el('div');
    body.append(el('p', { style: 'font-weight:700' }, '最後まで読みました。おつかれさまでした。'));
    body.append(el('p', { class: 'hub-muted' }, '見たページとメモはマイページに残っています。'));
    const links = el('p', { class: 'hub-links' });
    links.append(el('a', { href: '/me/' }, 'マイページへ'), el('a', { href: '/' }, '次のハンズオンを探す'));
    body.append(links);
    box.append(body);
    return box;
  }

  function loginBox() {
    const box = el('section', { class: 'hub-box', id: 'hub-note' });
    box.append(el('h2', {}, 'メモ・進み具合'));
    const p = el('p', { class: 'hub-muted' });
    const a = el('a', { href: `/login/?next=${encodeURIComponent(path)}` }, 'ログイン');
    p.append(a, document.createTextNode('すると、このページにメモを残せて、見たページと進み具合が記録されます（Google アカウント・無料）。'));
    box.append(p);
    return box;
  }

  // ヘッダーの検索の枠に出す進み具合（どのページでも出す。押すとハンズオンのトップへ）。
  // 描き方は HubProgress.astro の window.__hubHeaderProgress（前回の結果を描画前に出すのと同じもの）
  const KEY = `handsondo-learn:${slug}`;
  function save(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  }
  function headerProgress(data) {
    if (!data.total) return;
    const count = Math.min(data.viewed.length, data.total);
    const done = Boolean(data.completedAt) || count >= data.total;
    const state = { count, total: data.total, done, viewed: data.viewed };
    window.__hubHeaderProgress?.(state);
    save(state);
  }

  function headerLogin() {
    window.__hubHeaderProgress?.({ login: true });
    save({ login: true });
  }

  async function run() {
    let res;
    try {
      res = await fetch('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path }) });
    } catch {
      return;
    }
    const main = content();
    if (res.status === 401) {
      headerLogin();
      main?.append(loginBox());
      return;
    }
    if (!res.ok) return;
    const data = await res.json();

    const viewed = new Set(data.viewed);
    headerProgress(data);
    for (const a of sidebarLinks()) if (viewed.has(new URL(a.href).pathname)) a.setAttribute('data-hub-viewed', '');

    if (data.justCompleted) main?.append(doneBox());
    main?.append(noteBox(data.note));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
