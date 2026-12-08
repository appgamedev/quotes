// Share a proverb or riddle as Instagram-ready pictures (1080×1350, 4:5 portrait).
// Proverbs make one picture. Riddles make a two-picture carousel: the riddle, then the answer.
// On phones the system share sheet opens with the pictures, so Instagram can be picked;
// elsewhere they are downloaded. The caption (with the tag) is copied to the clipboard,
// because Instagram ignores text passed alongside images.
(() => {
  const HANDLE = '@tigrinyaproverbs';
  const TAGS = '#tigrinya #tigrinyaproverbs #ምሳሌ #eritrea #ethiopia #proverbs';
  const W = 1080, H = 1350;
  const css = getComputedStyle(document.documentElement);
  const C = { bg:'#f4ead8', paper:'#fbf5ea', ink:'#2a1d13', muted:'#7a6553', line:'#e3d3b9', accent:'#a8521b', accent2:'#26406b' };

  function band(ctx, y){
    for (let x = 0; x < W; x += 28) {
      ctx.fillStyle = C.accent;  ctx.fillRect(x, y, 10, 5);      ctx.fillRect(x + 14, y + 10, 10, 5);
      ctx.fillStyle = C.accent2; ctx.fillRect(x + 14, y, 10, 5); ctx.fillRect(x, y + 10, 10, 5);
    }
  }
  function wrap(ctx, text, maxW){
    const out = []; let line = '';
    for (const w of text.split(/\s+/).filter(Boolean)) {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
    }
    if (line) out.push(line);
    return out;
  }
  // Largest font size (≤ max) at which `paras` fit in the box; returns wrapped lines.
  function fit(ctx, family, paras, maxW, boxH, max, min = 28){
    let size = max, lines, lh;
    for (; size >= min; size -= 2) {
      ctx.font = `${size}px ${family}`;
      lines = paras.flatMap(l => wrap(ctx, l, maxW)); lh = size * 1.5;
      if (lines.length * lh <= boxH) break;
    }
    return { size, lines, lh };
  }
  function drawLines(ctx, f, top, boxH, color){
    ctx.font = `${f.size}px ${f.family}`;
    ctx.fillStyle = color;
    let y = top + (boxH - f.lines.length * f.lh) / 2 + f.size * 1.05;
    for (const l of f.lines) { ctx.fillText(l, W / 2, y); y += f.lh; }
  }

  // slide: {label, body:[lines], small:[lines]?, hint?, page?, num?}
  async function render(slide){
    const pfont = (css.getPropertyValue('--pfont') || '"Brana"').trim() || '"Brana"';
    const fam = `${pfont}, "Noto Serif Ethiopic", serif`;
    const all = [...slide.body, ...(slide.small || [])].join(' ');
    await Promise.all([
      document.fonts.load(`60px ${pfont}`, all),
      document.fonts.load('40px "Agbalumo"', 'ጥንታዊ ምሳሌ' + HANDLE),
      document.fonts.load('30px "Menbere"', slide.label + (slide.hint || '') + '№0123456789/→')
    ]).catch(() => {});

    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    band(ctx, 36); band(ctx, H - 51);

    const cx = 70, cy = 110, cw = W - 140, ch = H - 230;
    ctx.fillStyle = C.paper; ctx.strokeStyle = C.line; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 36); ctx.fill(); ctx.stroke();

    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = C.ink; ctx.font = '64px "Agbalumo", serif';
    ctx.fillText('ጥንታዊ ምሳሌ', W / 2, cy + 120);
    ctx.fillStyle = C.accent; ctx.font = '500 26px "Menbere", sans-serif';
    ctx.fillText(slide.label.toUpperCase(), W / 2, cy + 170);
    ctx.fillStyle = C.line; ctx.fillRect(W / 2 - 60, cy + 200, 120, 3);
    if (slide.page) {
      ctx.fillStyle = C.muted; ctx.font = '24px "Menbere", sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(slide.page, cx + cw - 36, cy + 52); ctx.textAlign = 'center';
    }

    ctx.fillStyle = C.accent; ctx.globalAlpha = .12; ctx.font = '260px "Agbalumo", serif';
    ctx.fillText('«', cx + 110, cy + 430); if (!slide.hint) ctx.fillText('»', cx + cw - 110, cy + ch - 110);
    ctx.globalAlpha = 1;

    const maxW = cw - 160;
    let top = cy + 250;
    const bottom = cy + ch - (slide.hint ? 230 : 170);
    if (slide.small) {               // the riddle, repeated small above the answer
      const s = fit(ctx, fam, slide.small, maxW, 230, 40, 24); s.family = fam;
      const h = Math.min(230, s.lines.length * s.lh);
      drawLines(ctx, s, top, h, C.muted);
      top += h + 50;
      ctx.fillStyle = C.line; ctx.fillRect(W / 2 - 40, top - 28, 80, 3);
    }
    const b = fit(ctx, fam, slide.body, maxW, bottom - top, slide.small ? 96 : 78); b.family = fam;
    drawLines(ctx, b, top, bottom - top, slide.small ? C.accent2 : C.ink);

    if (slide.hint) {
      ctx.fillStyle = C.accent2; ctx.font = '500 32px "Menbere", sans-serif';
      ctx.fillText(slide.hint, W / 2, cy + ch - 150);
    }
    ctx.fillStyle = C.accent; ctx.font = '48px "Agbalumo", serif';
    ctx.fillText(HANDLE, W / 2, cy + ch - 70);
    if (slide.num) { ctx.fillStyle = C.muted; ctx.font = '24px "Menbere", sans-serif'; ctx.fillText('№ ' + slide.num, W / 2, cy + ch - 30); }

    return new Promise(res => cv.toBlob(bl => res({ blob: bl, url: cv.toDataURL('image/png') }), 'image/png'));
  }

  /* ---------- modal ---------- */
  const st = document.createElement('style');
  st.textContent = `
  .sh-ov{position:fixed;inset:0;background:#0008;z-index:50;display:flex;align-items:center;justify-content:center;padding:16px;animation:shf .2s}
  @keyframes shf{from{opacity:0}}
  .sh-box{background:var(--paper);color:var(--ink);border-radius:18px;max-width:420px;width:100%;padding:16px;box-shadow:0 20px 60px #0006;max-height:100%;overflow:auto}
  .sh-imgs{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}
  .sh-imgs::-webkit-scrollbar{display:none}
  .sh-imgs img{flex:0 0 100%;width:100%;scroll-snap-align:center;border-radius:10px;display:block;border:1px solid var(--line);aspect-ratio:4/5;background:var(--bg)}
  .sh-dots{text-align:center;color:var(--muted);font-size:.8rem;margin-top:6px}
  .sh-box .row{margin-top:12px;justify-content:center}
  .sh-cap{font-size:.8rem;color:var(--muted);text-align:center;margin:10px 0 0}
  .sh-ig{background:linear-gradient(45deg,#f9a03f,#e1306c,#833ab4)!important;border:0!important;color:#fff!important}`;
  document.head.appendChild(st);

  function build(p, opts){
    const num = p.id || p.n;
    if (opts.answer) {   // riddle → two-picture carousel
      return {
        slides: [
          { label: 'ሕንቅሕንቅሊተይ · Riddle', body: p.lines, hint: 'መልሲ ንምርኣይ ኣንሸራትቱ →  Swipe for the answer', page: '1 / 2', num },
          { label: 'መልሲ · Answer', body: [opts.answer], small: p.lines, page: '2 / 2', num }
        ],
        caption: `ሕንቅሕንቅሊተይ… 🤔\n${p.lines.join('\n')}\n\nመልሲ ንምርኣይ ኣንሸራትቱ ➡️ Swipe for the answer\n\n— ጥንታዊ ምሳሌ\n${HANDLE}\n${TAGS} #riddles #ሕንቅሕንቅሊተይ`,
        name: i => `tigrinya-riddle-${num}-${i ? 'answer' : 'riddle'}.png`
      };
    }
    return {
      slides: [{ label: opts.label || 'ምሳሌ ትግርኛ · Tigrinya proverb', body: p.lines, num }],
      caption: `${p.lines.join('\n')}\n\n— ጥንታዊ ምሳሌ\n${HANDLE}\n${TAGS}`,
      name: () => `tigrinya-proverb-${num}.png`
    };
  }

  window.shareProverb = async (p, opts = {}) => {
    const spec = build(p, opts), many = spec.slides.length > 1;
    const ov = document.createElement('div'); ov.className = 'sh-ov';
    ov.innerHTML = `<div class="sh-box" role="dialog" aria-modal="true" aria-label="Share pictures">
      <div class="sh-imgs">${spec.slides.map((s, i) => `<img alt="Share picture ${i + 1}">`).join('')}</div>
      ${many ? '<div class="sh-dots">‹ 2 ስእልታት · 2 pictures, swipe to preview ›</div>' : ''}
      <div class="row">
        <button class="btn primary sh-ig" data-a="share" disabled>Instagram · ኣካፍል</button>
        <button class="btn" data-a="save" disabled>⤓ ኣውርድ · Save</button>
        <button class="btn" data-a="close" aria-label="Close">✕</button>
      </div>
      <p class="sh-cap">${many ? 'Posts as a 2-picture carousel: riddle first, answer second. ' : ''}Caption with ${HANDLE} is copied for you. Paste it into your Instagram post.</p></div>`;
    document.body.appendChild(ov);
    const esc = e => { if (e.key === 'Escape') close(); };
    const close = () => { ov.remove(); document.removeEventListener('keydown', esc); };
    document.addEventListener('keydown', esc);

    const out = [];
    for (const s of spec.slides) out.push(await render(s));
    const imgs = ov.querySelectorAll('.sh-imgs img');
    out.forEach((o, i) => imgs[i].src = o.url);
    const files = out.map((o, i) => new File([o.blob], spec.name(i), { type: 'image/png' }));
    const canShare = !!(navigator.canShare && navigator.canShare({ files }));
    const bShare = ov.querySelector('[data-a=share]'), bSave = ov.querySelector('[data-a=save]');
    bShare.disabled = bSave.disabled = false;
    if (!canShare) { bShare.textContent = many ? '⤓ Save both for Instagram' : '⤓ Save for Instagram'; bSave.hidden = true; }

    const copyCaption = () => navigator.clipboard?.writeText(spec.caption).catch(() => {});
    const download = () => out.forEach((o, i) => setTimeout(() => {
      const a = document.createElement('a'); a.href = o.url; a.download = spec.name(i); a.click();
    }, i * 400));

    ov.addEventListener('click', async e => {
      if (e.target === ov) return close();
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      if (a === 'close') return close();
      copyCaption();                                  // don't await: keep the gesture for share()
      if (a === 'save' || !canShare) { download(); window.toast?.(many ? 'Both pictures saved, caption copied' : 'Saved, caption copied'); return; }
      try { await navigator.share({ files, text: spec.caption }); close(); }
      catch (err) { if (err.name !== 'AbortError') download(); }
    });
  };
})();
