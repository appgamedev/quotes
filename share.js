// Share a proverb as an Instagram-ready picture (1080×1350, 4:5 portrait).
// On phones this opens the system share sheet with the image, so Instagram can be picked;
// elsewhere the image is downloaded. The caption (with the tag) is copied to the clipboard,
// because Instagram ignores text passed alongside an image.
(() => {
  const HANDLE = '@tigrinyaproverbs';
  const TAGS = '#tigrinya #tigrinyaproverbs #ምሳሌ #eritrea #ethiopia #proverbs';
  const W = 1080, H = 1350;

  const css = getComputedStyle(document.documentElement);
  const C = {
    bg: '#f4ead8', paper: '#fbf5ea', ink: '#2a1d13', muted: '#7a6553',
    line: '#e3d3b9', accent: '#a8521b', accent2: '#26406b'
  };

  function band(ctx, y){
    // woven border like the site header: two rows of small blocks
    const colors = [C.accent, C.accent2];
    for (let x = 0, i = 0; x < W; x += 28, i++) {
      ctx.fillStyle = colors[0]; ctx.fillRect(x, y, 10, 5); ctx.fillRect(x + 14, y + 10, 10, 5);
      ctx.fillStyle = colors[1]; ctx.fillRect(x + 14, y, 10, 5); ctx.fillRect(x, y + 10, 10, 5);
    }
  }

  function wrap(ctx, text, maxW){
    const words = text.split(/\s+/).filter(Boolean), out = [];
    let line = '';
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
    }
    if (line) out.push(line);
    return out;
  }

  async function render(p, opts = {}){
    const pfont = (css.getPropertyValue('--pfont') || '"Brana"').trim() || '"Brana"';
    const text = p.lines.join(' ');
    await Promise.all([
      document.fonts.load(`60px ${pfont}`, text),
      document.fonts.load('40px "Agbalumo"', 'ጥንታዊ ምሳሌ' + HANDLE),
      document.fonts.load('30px "Menbere"', 'ምሳሌ №0123456789 Tigrinya proverb')
    ]).catch(() => {});

    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    band(ctx, 36); band(ctx, H - 51);

    // card
    const cx = 70, cy = 110, cw = W - 140, ch = H - 230, r = 36;
    ctx.fillStyle = C.paper; ctx.strokeStyle = C.line; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, r); ctx.fill(); ctx.stroke();

    // header
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = C.ink; ctx.font = '64px "Agbalumo", serif';
    ctx.fillText('ጥንታዊ ምሳሌ', W / 2, cy + 120);
    ctx.fillStyle = C.accent; ctx.font = '500 26px "Menbere", sans-serif';
    ctx.fillText((opts.label || 'ምሳሌ ትግርኛ · TIGRINYA PROVERB').toUpperCase(), W / 2, cy + 170);
    ctx.fillStyle = C.line; ctx.fillRect(W / 2 - 60, cy + 200, 120, 3);

    // big quote marks
    ctx.fillStyle = C.accent; ctx.globalAlpha = .12; ctx.font = '260px "Agbalumo", serif';
    ctx.fillText('«', cx + 110, cy + 430); ctx.fillText('»', cx + cw - 110, cy + ch - 110);
    ctx.globalAlpha = 1;

    // proverb: fit the biggest size that stays inside the text box
    const boxTop = cy + 250, boxBottom = cy + ch - 170, maxW = cw - 160;
    let size = 78, lines, lh;
    for (; size >= 30; size -= 2) {
      ctx.font = `${size}px ${pfont}, "Noto Serif Ethiopic", serif`;
      lines = p.lines.flatMap(l => wrap(ctx, l, maxW));
      lh = size * 1.55;
      if (lines.length * lh <= boxBottom - boxTop) break;
    }
    ctx.fillStyle = C.ink;
    let y = boxTop + (boxBottom - boxTop - lines.length * lh) / 2 + size;
    for (const l of lines) { ctx.fillText(l, W / 2, y); y += lh; }

    // footer
    ctx.fillStyle = C.accent; ctx.font = '48px "Agbalumo", serif';
    ctx.fillText(HANDLE, W / 2, cy + ch - 70);
    if (p.id || p.n) {
      ctx.fillStyle = C.muted; ctx.font = '24px "Menbere", sans-serif';
      ctx.fillText('№ ' + (p.id || p.n), W / 2, cy + ch - 30);
    }
    return new Promise(res => cv.toBlob(b => res({ blob: b, url: cv.toDataURL('image/png') }), 'image/png'));
  }

  /* ---------- modal ---------- */
  const st = document.createElement('style');
  st.textContent = `
  .sh-ov{position:fixed;inset:0;background:#0008;z-index:50;display:flex;align-items:center;justify-content:center;padding:16px;animation:shf .2s}
  @keyframes shf{from{opacity:0}}
  .sh-box{background:var(--paper);color:var(--ink);border-radius:18px;max-width:420px;width:100%;padding:16px;box-shadow:0 20px 60px #0006;max-height:100%;overflow:auto}
  .sh-box img{width:100%;border-radius:10px;display:block;border:1px solid var(--line);aspect-ratio:4/5;background:var(--bg)}
  .sh-box .row{margin-top:12px;justify-content:center}
  .sh-cap{font-size:.8rem;color:var(--muted);text-align:center;margin:10px 0 0}
  .sh-ig{background:linear-gradient(45deg,#f9a03f,#e1306c,#833ab4)!important;border:0!important;color:#fff!important}`;
  document.head.appendChild(st);

  function caption(p){ return `${p.lines.join('\n')}\n\n— ጥንታዊ ምሳሌ\n${HANDLE}\n${TAGS}`; }
  function fname(p){ return `tigrinya-proverb-${p.id || p.n || 'card'}.png`; }

  window.shareProverb = async (p, opts = {}) => {
    const ov = document.createElement('div'); ov.className = 'sh-ov';
    ov.innerHTML = `<div class="sh-box" role="dialog" aria-modal="true" aria-label="Share picture">
      <img alt="Picture of the proverb for sharing">
      <div class="row">
        <button class="btn primary sh-ig" data-a="share" disabled>Instagram · ኣካፍል</button>
        <button class="btn" data-a="save" disabled>⤓ ኣውርድ · Save</button>
        <button class="btn" data-a="close">✕</button>
      </div>
      <p class="sh-cap">Caption with ${HANDLE} is copied for you. Paste it into your Instagram post.</p></div>`;
    document.body.appendChild(ov);
    const close = () => { ov.remove(); document.removeEventListener('keydown', esc); };
    const esc = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    ov.addEventListener('click', e => { if (e.target === ov) close(); });

    const { blob, url } = await render(p, opts);
    ov.querySelector('img').src = url;
    const file = new File([blob], fname(p), { type: 'image/png' });
    const canShare = navigator.canShare && navigator.canShare({ files: [file] });
    const btnShare = ov.querySelector('[data-a=share]'), btnSave = ov.querySelector('[data-a=save]');
    btnSave.disabled = false; btnShare.disabled = false;
    if (!canShare) { btnShare.textContent = '⤓ Save for Instagram'; btnSave.hidden = true; }

    const copyCaption = () => navigator.clipboard?.writeText(caption(p)).catch(() => {});
    const download = () => { const a = document.createElement('a'); a.href = url; a.download = fname(p); a.click(); };

    ov.onclick = async e => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      if (a === 'close') return close();
      copyCaption();                       // keep the gesture for share(), don't await
      if (a === 'save' || !canShare) { download(); window.toast?.('Saved, caption copied'); return; }
      try { await navigator.share({ files: [file], text: caption(p) }); close(); }
      catch (err) { if (err.name !== 'AbortError') download(); }
    };
  };
})();
