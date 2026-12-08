// Share a proverb or riddle as Instagram-ready pictures (1080×1350, 4:5 portrait).
// Proverbs make one picture. Riddles make a two-picture carousel: the riddle, then the answer.
// On phones the system share sheet opens with the pictures, so Instagram can be picked;
// elsewhere they are downloaded. The caption (with the tag) is copied to the clipboard,
// because Instagram ignores text passed alongside images.
(() => {
  const HANDLE = '@tigrinyaproverbs';
  const TAGS = '#tigrinya #tigrinyaproverbs #ምሳሌ #eritrea #ethiopia #proverbs';
  const W = 1080, H = 1350;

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
  function fit(ctx, tpl, paras, maxW, boxH, max, min, family){
    let size = max, lines, lh, font;
    for (; size >= min; size -= 2) {
      font = tpl.replace('{s}', size + 'px ') + family;
      ctx.font = font;
      lines = paras.flatMap(l => wrap(ctx, l, maxW)); lh = size * 1.42;
      if (lines.length * lh <= boxH) break;
    }
    return { size, lines, lh, font };
  }

  // Dark style: navy background, gold ornament + rule, big bold cream text left-aligned,
  // italic subtitle, small label bottom-left and handle bottom-right.
  const D = { bg:'#1e1c2f', ink:'#f3ead9', soft:'#b9b2c8', muted:'#8d87a0', gold:'#d8b878' };
  const BODY = '"Menbere", "Noto Sans Ethiopic", sans-serif';

  // Logo: ም (for ምሳሌ) inside a ring of diamonds, echoing the site's woven tibeb border.
  function logo(ctx, x, y, r){
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = D.gold;
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8, s = r * (i % 2 ? .07 : .12), px = Math.cos(a) * r, py = Math.sin(a) * r;
      ctx.beginPath(); ctx.moveTo(px, py - s); ctx.lineTo(px + s, py); ctx.lineTo(px, py + s); ctx.lineTo(px - s, py); ctx.closePath(); ctx.fill();
    }
    ctx.font = `${r * 1.1}px "Brana", serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('ም', 0, r * .06);
    ctx.restore();
  }

  // slide: {label, body:[lines], sub:[lines]?, page?, num?}
  async function render(slide){
    const all = [...slide.body, ...(slide.sub || []), slide.label].join(' ');
    await Promise.all([
      document.fonts.load('700 80px "Menbere"', all),
      document.fonts.load('60px "Brana"', 'ም'),
      document.fonts.load('italic 300 34px "Menbere"', all + HANDLE + '№0123456789/→')
    ]).catch(() => {});

    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H);
    logo(ctx, W - 132, 160, 56);
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';

    const X = 96, maxW = W - X * 2;
    if (slide.page) { ctx.fillStyle = D.muted; ctx.font = '300 26px "Menbere", sans-serif'; ctx.fillText(slide.page, X, 160); }

    // measure body (largest bold size that fits) and subtitle
    const big = fit(ctx, `700 ${'{s}'}`, slide.body, maxW, 640, 112, 44, BODY);
    let sub = null;
    if (slide.sub) sub = fit(ctx, `italic 300 ${'{s}'}`, slide.sub, maxW, 260, 38, 24, BODY);
    const gap = 60, ruleGap = 70;
    const blockH = ruleGap + big.lines.length * big.lh + (sub ? gap + sub.lines.length * sub.lh : 0);
    let y = Math.max(300, (H - blockH) / 2 - 20);

    ctx.fillStyle = D.gold; ctx.fillRect(X, y, 72, 4);
    y += ruleGap;
    ctx.fillStyle = D.ink; ctx.font = big.font;
    for (const l of big.lines) { y += big.lh; ctx.fillText(l, X, y - big.lh * .22); }
    if (sub) {
      y += gap; ctx.fillStyle = D.soft; ctx.font = sub.font;
      for (const l of sub.lines) { y += sub.lh; ctx.fillText(l, X, y - sub.lh * .25); }
    }

    // footer
    ctx.font = '300 28px "Menbere", sans-serif'; ctx.fillStyle = D.muted;
    ctx.fillText(slide.label + (slide.num ? '  ·  № ' + slide.num : ''), X, H - 120);
    ctx.textAlign = 'right'; ctx.fillText(HANDLE, W - X, H - 120);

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
  .sh-imgs img{flex:0 0 100%;width:100%;scroll-snap-align:center;border-radius:10px;display:block;border:1px solid var(--line);aspect-ratio:4/5;background:#1e1c2f}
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
          { label: 'ሕንቅሕንቅሊተይ', body: p.lines, sub: ['መልሲ ንምርኣይ ኣንሸራትቱ →', 'Swipe for the answer'], page: '1 / 2', num },
          { label: 'ሕንቅሕንቅሊተይ · መልሲ', body: [opts.answer], sub: p.lines, page: '2 / 2', num }
        ],
        caption: `ሕንቅሕንቅሊተይ… 🤔\n${p.lines.join('\n')}\n\nመልሲ ንምርኣይ ኣንሸራትቱ ➡️ Swipe for the answer\n\n— ጥንታዊ ምሳሌ\n${HANDLE}\n${TAGS} #riddles #ሕንቅሕንቅሊተይ`,
        name: i => `tigrinya-riddle-${num}-${i ? 'answer' : 'riddle'}.png`
      };
    }
    return {
      slides: [{ label: opts.label || 'ጥንታዊ ምሳሌ', body: p.lines, num }],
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
