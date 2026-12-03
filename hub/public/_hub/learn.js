// 各ハンズオンのページに読み込む学習機能（packages/shared/hub.mjs の hubHead が差し込む）。
// ページの HTML はログインしていてもいなくても同じで、ここでログインしている人にだけ表示を足す:
//   - 開いたページを「見た」と記録する（POST /api/progress。Worker が D1 に書く）
//   - サイドバーの見たページに ✓ を付ける
//   - ハンズオンのトップに「続きから」と進み具合を出す
//   - ページの下にメモ欄（本人だけが見られる。入力が止まって 1 秒で保存）
(() => {
  const path = location.pathname.replace(/index\.html$/, '').replace(/([^/])$/, '$1/');
  const slug = path.split('/')[1];
  if (!slug) return;

  const css = `
  [data-hub-viewed]::after{content:"✓";margin-left:.4em;color:var(--sl-color-green,#16a34a);font-size:.85em}
  .hub-box{margin:2.5rem 0 1rem;padding:1rem 1.25rem;border:1px solid var(--sl-color-gray-5,#ddd);border-radius:.5rem}
  .hub-box h2{font-size:var(--sl-text-lg,1.1rem);margin:0 0 .5rem}
  .hub-box textarea{width:100%;min-height:7rem;padding:.6rem;border:1px solid var(--sl-color-gray-5,#ccc);border-radius:.4rem;background:var(--sl-color-black,#fff);color:var(--sl-color-white,#111);font:inherit;resize:vertical}
  .hub-muted{color:var(--sl-color-gray-3,#666);font-size:var(--sl-text-sm,.875rem)}
  .hub-resume{margin:0 0 1.5rem;padding:.75rem 1rem;border-radius:.5rem;background:var(--sl-color-accent-low,#eef2ff)}
  .hub-bar{height:6px;border-radius:3px;background:var(--sl-color-gray-5,#ddd);overflow:hidden;margin:.4rem 0}
  .hub-bar span{display:block;height:100%;background:var(--sl-color-accent,#2563eb)}`;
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
    const status = el('p', { class: 'hub-muted' }, note ? `保存済み（${note.updated_at.slice(0, 10)}）` : 'マイページで一覧できます');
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

  function loginBox() {
    const box = el('section', { class: 'hub-box', id: 'hub-note' });
    box.append(el('h2', {}, 'メモ・進み具合'));
    const p = el('p', { class: 'hub-muted' });
    const a = el('a', { href: `/login/?next=${encodeURIComponent(path)}` }, 'ログイン');
    p.append(a, document.createTextNode('すると、このページにメモを残せて、見たページと進み具合が記録されます（Google アカウント・無料）。'));
    box.append(p);
    return box;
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
      main?.append(loginBox());
      return;
    }
    if (!res.ok) return;
    const data = await res.json();

    const viewed = new Set(data.viewed);
    for (const a of sidebarLinks()) if (viewed.has(new URL(a.href).pathname)) a.setAttribute('data-hub-viewed', '');

    if (path === `/${slug}/` && main) {
      const box = el('div', { class: 'hub-resume' });
      if (data.total) {
        const pct = Math.round((data.viewed.length / data.total) * 100);
        box.append(el('div', { class: 'hub-muted' }, `進み具合 ${data.viewed.length} / ${data.total} ページ${data.completedAt ? '（完了）' : ''}`));
        const bar = el('div', { class: 'hub-bar' });
        bar.append(el('span', { style: `width:${pct}%` }));
        box.append(bar);
      }
      if (data.lastPath && data.lastPath !== path) {
        const p = el('p', { style: 'margin:.25rem 0 0' }, '前回の続き: ');
        p.append(el('a', { href: data.lastPath }, titleOf(data.lastPath)));
        box.append(p);
      }
      if (box.childNodes.length) main.prepend(box);
    }
    main?.append(noteBox(data.note));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
