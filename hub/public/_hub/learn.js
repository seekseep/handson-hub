// 各ハンズオンのページに読み込む学習機能（packages/shared/hub.mjs の hubHead が差し込む）。
// ページの HTML はログインしていてもいなくても同じで、ここでログインしている人にだけ表示を足す:
//   - 開いたページを「見た」と記録する（POST /api/progress。Worker が D1 に書く）
//   - サイドバーの見たページに ✓ を付ける
//   - ハンズオンのトップに「続きから」と進み具合を出す
//   - ページの下にメモ欄（本人だけが見られる。入力が止まって 1 秒で保存）
//   - ヘッダーの検索の枠（HubProgress.astro）に進み具合。ログインしていなければログインへの案内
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
  .hub-progress{--hp-accent:var(--sl-color-accent,#4f46e5);--hp-accent-high:var(--sl-color-accent-high,#312e81);--hp-accent-low:var(--sl-color-accent-low,#e0e7ff);
    position:relative;overflow:hidden;margin:0 0 2rem;border:1px solid var(--sl-color-hairline,#e5e7eb);border-radius:1rem;
    background:linear-gradient(135deg,color-mix(in srgb,var(--hp-accent-low) 75%,transparent),transparent 65%),var(--sl-color-bg,#fff);
    box-shadow:0 1px 2px rgb(0 0 0 / .04),0 8px 24px -12px color-mix(in srgb,var(--hp-accent) 35%,transparent)}
  .hub-progress[data-done]{--hp-accent:var(--sl-color-green,#16a34a);--hp-accent-high:var(--sl-color-green-high,#14532d);--hp-accent-low:var(--sl-color-green-low,#dcfce7)}
  .hub-progress__main{display:flex;align-items:center;gap:1.1rem;padding:1.1rem 1.25rem}
  .hub-progress__ring{position:relative;flex:none;width:4.25rem;height:4.25rem}
  .hub-progress__ring svg{display:block;width:100%;height:100%;transform:rotate(-90deg)}
  .hub-progress__ring circle{fill:none;stroke-width:7}
  .hub-progress__ring .t{stroke:color-mix(in srgb,var(--sl-color-gray-5,#ddd) 80%,transparent)}
  .hub-progress__ring .f{stroke:var(--hp-accent);stroke-linecap:round;transition:stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)}
  .hub-progress__pct{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:1rem;color:var(--sl-color-white,#111);font-variant-numeric:tabular-nums;letter-spacing:-.02em}
  .hub-progress[data-done] .hub-progress__pct{font-size:.85rem}
  .hub-progress__pct small{font-size:.65em;font-weight:600;margin-left:.05em;color:var(--sl-color-gray-3,#666)}
  .hub-progress__body{flex:1;min-width:0}
  .hub-progress__head{display:flex;align-items:baseline;flex-wrap:wrap;gap:.25rem .6rem;margin:0 0 .6rem}
  .hub-progress__label{font-size:.7rem;font-weight:700;letter-spacing:.14em;color:var(--hp-accent-high)}
  .sl-markdown-content .hub-progress__count,.hub-progress__count{margin:0;font-size:var(--sl-text-sm,.875rem);color:var(--sl-color-gray-2,#444);font-variant-numeric:tabular-nums}
  .hub-progress__count b{font-size:1.5rem;font-weight:800;color:var(--sl-color-white,#111);letter-spacing:-.02em}
  .hub-progress__badge{display:inline-flex;align-items:center;gap:.25em;padding:.1rem .55rem;border-radius:999px;font-size:.7rem;font-weight:700;color:var(--sl-color-black,#fff);background:var(--hp-accent)}
  .hub-progress__track{display:flex;gap:3px;height:.5rem}
  .hub-progress__track i{flex:1;border-radius:999px;background:color-mix(in srgb,var(--sl-color-gray-5,#ddd) 80%,transparent);transition:background-color .4s ease}
  .hub-progress__track i[data-on]{background:linear-gradient(90deg,var(--hp-accent),color-mix(in srgb,var(--hp-accent) 70%,var(--hp-accent-high)))}
  .hub-progress__track i[data-here]{box-shadow:0 0 0 2px var(--sl-color-bg,#fff),0 0 0 3.5px var(--hp-accent)}
  .hub-progress__fill{flex:1;border-radius:999px;overflow:hidden;background:color-mix(in srgb,var(--sl-color-gray-5,#ddd) 80%,transparent)}
  .hub-progress__fill span{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--hp-accent),color-mix(in srgb,var(--hp-accent) 70%,var(--hp-accent-high)));transition:width 1s cubic-bezier(.2,.8,.2,1)}
  .sl-markdown-content a.hub-progress__resume,.hub-progress__resume{display:flex;align-items:center;gap:.75rem;margin:0;padding:.75rem 1.25rem;border-top:1px solid var(--sl-color-hairline,#e5e7eb);color:inherit;text-decoration:none;background:color-mix(in srgb,var(--sl-color-gray-6,#f5f5f5) 50%,transparent);transition:background-color .2s ease}
  .hub-progress__resume:hover{background:color-mix(in srgb,var(--hp-accent-low) 70%,transparent)}
  .hub-progress__resume small{flex:none;font-size:.7rem;font-weight:700;letter-spacing:.08em;color:var(--sl-color-gray-3,#666)}
  .hub-progress__resume span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;color:var(--sl-color-white,#111)}
  .hub-progress__resume em{flex:none;display:grid;place-items:center;width:1.9rem;height:1.9rem;border-radius:50%;font-style:normal;color:var(--sl-color-black,#fff);background:var(--hp-accent);transition:transform .2s ease}
  .hub-progress__resume:hover em{transform:translateX(3px)}
  @media (max-width:30rem){.hub-progress__main{gap:.85rem;padding:1rem}.hub-progress__ring{width:3.5rem;height:3.5rem}.hub-progress__pct{font-size:.85rem}.hub-progress__resume{padding:.7rem 1rem}}
  @media (prefers-reduced-motion:reduce){.hub-progress *{transition:none!important}}
  .hub-hp a{display:flex;align-items:center;gap:.7rem;width:100%;max-width:26rem;box-sizing:border-box;padding:.5rem .9rem;border:1px solid var(--sl-color-gray-5,#ddd);border-radius:.5rem;background:var(--sl-color-black,#fff);color:var(--sl-color-gray-2,#444);font-size:var(--sl-text-sm,.875rem);line-height:1.2;text-decoration:none;white-space:nowrap}
  .hub-hp a:hover{border-color:var(--sl-color-gray-4,#999);color:var(--sl-color-white,#111)}
  .hub-hp__label{flex:none;font-weight:700;color:var(--sl-color-white,#111)}
  .hub-hp__bar{flex:1;min-width:3rem;height:.45rem;border-radius:999px;overflow:hidden;background:color-mix(in srgb,var(--sl-color-gray-5,#ddd) 80%,transparent)}
  .hub-hp__bar span{display:block;height:100%;border-radius:inherit;background:var(--sl-color-accent,#4f46e5);transition:width .8s cubic-bezier(.2,.8,.2,1)}
  .hub-hp a[data-done] .hub-hp__bar span{background:var(--sl-color-green,#16a34a)}
  .hub-hp__num{flex:none;font-variant-numeric:tabular-nums}
  .hub-hp__login{color:var(--sl-color-accent-high,#312e81);font-weight:600}
  @media (max-width:50rem){.hub-hp a{gap:.45rem;padding:.4rem .6rem}.hub-hp__label{display:none}.hub-hp__login-tail{display:none}}`;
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

  function loginBox() {
    const box = el('section', { class: 'hub-box', id: 'hub-note' });
    box.append(el('h2', {}, 'メモ・進み具合'));
    const p = el('p', { class: 'hub-muted' });
    const a = el('a', { href: `/login/?next=${encodeURIComponent(path)}` }, 'ログイン');
    p.append(a, document.createTextNode('すると、このページにメモを残せて、見たページと進み具合が記録されます（Google アカウント・無料）。'));
    box.append(p);
    return box;
  }

  const svg = (tag, attrs) => {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    return e;
  };

  // ハンズオンのトップに出す進み具合のカード（リング・ページごとの目盛り・前回の続き）。
  // 色は Starlight のテーマの変数を使うので、ライト/ダークのどちらでもなじむ。完了すると緑になる。
  function progressBox(data, viewed) {
    const resume = data.lastPath && data.lastPath !== path ? data.lastPath : null;
    if (!data.total && !resume) return null;
    const box = el('section', { class: 'hub-progress not-content', 'aria-label': '進み具合' });
    const done = Boolean(data.completedAt) || (data.total > 0 && data.viewed.length >= data.total);
    if (done) box.setAttribute('data-done', '');

    if (data.total) {
      const count = Math.min(data.viewed.length, data.total);
      const pct = Math.round((count / data.total) * 100);
      const main = el('div', { class: 'hub-progress__main' });

      const ring = el('div', { class: 'hub-progress__ring', role: 'img', 'aria-label': `${pct}% 完了` });
      const r = 15.5;
      const len = 2 * Math.PI * r;
      const s = svg('svg', { viewBox: '0 0 40 40', 'aria-hidden': 'true' });
      s.append(svg('circle', { class: 't', cx: 20, cy: 20, r }));
      const f = svg('circle', { class: 'f', cx: 20, cy: 20, r, 'stroke-dasharray': len, 'stroke-dashoffset': len });
      s.append(f);
      const pctEl = el('div', { class: 'hub-progress__pct' }, String(pct));
      pctEl.append(el('small', {}, '%'));
      ring.append(s, pctEl);

      const body = el('div', { class: 'hub-progress__body' });
      const head = el('div', { class: 'hub-progress__head' });
      head.append(el('span', { class: 'hub-progress__label' }, '進み具合'));
      const cnt = el('p', { class: 'hub-progress__count' });
      cnt.append(el('b', {}, String(count)), document.createTextNode(` / ${data.total} ページ`));
      head.append(cnt);
      if (done) head.append(el('span', { class: 'hub-progress__badge' }, '✓ 完了'));

      // サイドバーのページ数と全ページ数が合えば、ページごとの目盛りにして見たページを塗る
      const pages = [...new Set(sidebarLinks().map((a) => new URL(a.href).pathname).filter((p) => p.startsWith(`/${slug}/`)))];
      if (!pages.includes(`/${slug}/`) && pages.length === data.total - 1) pages.unshift(`/${slug}/`);
      const track = el('div', { class: 'hub-progress__track', 'aria-hidden': 'true' });
      let fill;
      if (pages.length === data.total && data.total <= 60) {
        for (const p of pages) {
          const i = el('i', { title: titleOf(p) });
          if (viewed.has(p)) i.setAttribute('data-on', '');
          if (p === resume) i.setAttribute('data-here', '');
          track.append(i);
        }
      } else {
        const bar = el('div', { class: 'hub-progress__fill' });
        fill = el('span', { style: 'width:0' });
        bar.append(fill);
        track.append(bar);
      }
      body.append(head, track);
      main.append(ring, body);
      box.append(main);

      // 0 から伸びるように、描いてから値を入れる
      requestAnimationFrame(() => requestAnimationFrame(() => {
        f.setAttribute('stroke-dashoffset', String(len * (1 - count / data.total)));
        if (fill) fill.style.width = `${pct}%`;
      }));
    }

    if (resume) {
      const a = el('a', { class: 'hub-progress__resume', href: resume });
      a.append(el('small', {}, '前回の続き'), el('span', {}, titleOf(resume)), el('em', { 'aria-hidden': 'true' }, '→'));
      box.append(a);
    }
    return box;
  }

  // ヘッダーの検索の枠に出す進み具合（どのページでも出す。押すとハンズオンのトップへ）
  function headerProgress(data) {
    const slot = document.getElementById('hub-header-progress');
    if (!slot || !data.total) return;
    const count = Math.min(data.viewed.length, data.total);
    const pct = Math.round((count / data.total) * 100);
    const done = Boolean(data.completedAt) || count >= data.total;
    const a = el('a', { href: `/${slug}/`, title: `進み具合 ${count} / ${data.total} ページ（${pct}%）` });
    if (done) a.setAttribute('data-done', '');
    const bar = el('span', { class: 'hub-hp__bar', 'aria-hidden': 'true' });
    const fill = el('span', { style: 'width:0' });
    bar.append(fill);
    a.append(el('span', { class: 'hub-hp__label' }, done ? '✓ 完了' : '進み具合'), bar, el('span', { class: 'hub-hp__num' }, `${count} / ${data.total}`));
    slot.replaceChildren(a);
    // 0 から伸びるように少し遅らせて入れる（タブが裏にあって requestAnimationFrame が止まっていても入るよう setTimeout）
    setTimeout(() => (fill.style.width = `${pct}%`), 60);
  }

  function headerLogin() {
    const slot = document.getElementById('hub-header-progress');
    if (!slot) return;
    const a = el('a', { href: `/login/?next=${encodeURIComponent(path)}` });
    a.append(el('span', { class: 'hub-hp__login' }, 'ログイン'), el('span', { class: 'hub-hp__login-tail' }, 'して進み具合を記録する'));
    slot.replaceChildren(a);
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

    if (path === `/${slug}/` && main) {
      const box = progressBox(data, viewed);
      if (box) main.prepend(box);
    }
    main?.append(noteBox(data.note));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
