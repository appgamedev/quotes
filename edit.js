// Edit mode for fixing spelling. Turn on by opening the page with ?edit (turn off with the Exit button).
// Fixes apply at once and are kept in this browser; "Publish" commits them to corrections.js on GitHub
// using a fine-grained token the owner pastes once (stored only in this browser).
// Load order: data (proverbs.js / extras.js) → corrections.js → edit.js → page script.
(() => {
  const REPO = 'appgamedev/quotes', FILE = 'corrections.js', BRANCH = 'main';
  const LS_EDITS = 'tp_edits', LS_ON = 'tp_editmode', LS_TOKEN = 'tp_gh_token';
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
  const set = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)) } catch {} };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  const params = new URLSearchParams(location.search);
  if (params.has('edit')) set(LS_ON, true);
  const on = !!get(LS_ON, false);

  const published = window.CORRECTIONS || (window.CORRECTIONS = {});
  published.proverbs ||= {}; published.riddles ||= {};
  let local = get(LS_EDITS, { proverbs: {}, riddles: {} });
  local.proverbs ||= {}; local.riddles ||= {};

  // keep originals so a fix can be undone
  const PROV = window.PROVERBS ? new Map(window.PROVERBS.map(p => [String(p.id), p])) : null;
  const RIDD = window.RIDDLES ? new Map(window.RIDDLES.map(r => [String(r.n), r])) : null;
  const ORIG = { proverbs: {}, riddles: {} };
  PROV?.forEach((p, id) => ORIG.proverbs[id] = { lines: [...p.lines], en: p.en || '' });
  RIDD?.forEach((r, n) => ORIG.riddles[n] = { q: [...r.q], a: r.a, qe: r.qe || '', ae: r.ae || '', ex: r.ex || '' });
  // a fix is an object; older proverb fixes were a plain array of lines
  const norm1 = (kind, f) => !f ? null : (kind === 'proverbs' && Array.isArray(f) ? { lines: f } : f);
  function same(kind, v, o){
    v = norm1(kind, v); if (!o) return false;
    if (kind === 'proverbs') return v.lines.join('\n') === o.lines.join('\n') && (v.en ?? o.en) === o.en;
    return v.q.join('\n') === o.q.join('\n') && v.a === o.a && (v.qe ?? o.qe) === o.qe && (v.ae ?? o.ae) === o.ae && (v.ex ?? o.ex) === o.ex;
  }

  function effective(kind, id){ return norm1(kind, (on && local[kind][id]) || published[kind][id] || null); }
  function applyOne(kind, id){
    const f = effective(kind, id) || {}, o = ORIG[kind][id]; if (!o) return;
    if (kind === 'proverbs' && PROV?.has(id)) { const p = PROV.get(id); p.lines = [...(f.lines || o.lines)]; p.en = f.en ?? o.en; }
    if (kind === 'riddles' && RIDD?.has(id)) { const r = RIDD.get(id); r.q = [...(f.q || o.q)]; r.a = f.a ?? o.a; r.qe = f.qe ?? o.qe; r.ae = f.ae ?? o.ae; r.ex = f.ex ?? o.ex; }
  }
  for (const kind of ['proverbs', 'riddles']) {
    const ids = new Set([...Object.keys(published[kind]), ...(on ? Object.keys(local[kind]) : [])]);
    ids.forEach(id => applyOne(kind, id));
  }

  const EDIT = window.EDIT = {
    on,
    onChange: null,                       // page sets this: (kind, id) => re-render that item
    isFixed: (kind, id) => !!effective(kind, String(id)),
    open: (kind, id) => openEditor(kind, String(id)),
  };
  if (!on || window.EDIT_NO_UI) return;   // the game page applies fixes but shows no edit tools

  /* ---------- styles ---------- */
  const st = document.createElement('style');
  st.textContent = `
  .ed-bar{position:sticky;top:0;z-index:20;background:var(--ink);color:var(--bg);display:flex;gap:8px;align-items:center;flex-wrap:wrap;
    padding:8px 14px;font-size:.88rem}
  .ed-bar b{font-weight:500}.ed-bar .sp{flex:1}
  .ed-bar button{border:1px solid #fff4;background:none;color:inherit;border-radius:8px;padding:4px 10px;font:inherit;cursor:pointer}
  .ed-bar button.pub{background:var(--accent);border-color:var(--accent);color:#fff}
  .ed-bar button:disabled{opacity:.45;cursor:default}
  .ic.edit{color:var(--accent2)}
  li.fixed .n::after{content:" ✓";color:var(--accent2)}
  .ed-ov{position:fixed;inset:0;background:#0008;z-index:60;display:flex;align-items:center;justify-content:center;padding:16px}
  .ed-box{background:var(--paper);color:var(--ink);border-radius:16px;max-width:560px;width:100%;padding:18px;box-shadow:0 20px 60px #0006}
  .ed-box h3{margin:0 0 4px;font-size:1rem}.ed-box p{margin:0 0 10px;color:var(--muted);font-size:.82rem}
  .ed-box label{display:block;font-size:.8rem;color:var(--muted);margin:10px 0 4px}
  .ed-box textarea,.ed-box input{width:100%;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:10px;padding:10px;
    font-family:var(--serif);font-size:1.15rem;line-height:1.6}
  .ed-box input[type=password]{font-family:monospace;font-size:.9rem}
  .ed-box .orig{font-family:var(--serif);font-size:.9rem;color:var(--muted);background:var(--bg);border-radius:8px;padding:6px 10px;white-space:pre-wrap}
  .ed-box .row{margin-top:14px;justify-content:flex-end}
  .ed-box .en-in{font-family:var(--sans);font-size:1rem;font-style:italic}
  .ed-box .err{color:#c0392b}`;
  document.head.appendChild(st);

  /* ---------- top bar ---------- */
  const bar = document.createElement('div'); bar.className = 'ed-bar';
  document.body.prepend(bar);
  function count(){ return Object.keys(local.proverbs).length + Object.keys(local.riddles).length; }
  function drawBar(msg){
    const n = count(), pubN = Object.keys(published.proverbs).length + Object.keys(published.riddles).length;
    bar.innerHTML = `<b>✎ Edit mode</b><span>${msg || (n ? `${n} fix${n > 1 ? 'es' : ''} not published yet` : `${pubN} published fix${pubN === 1 ? '' : 'es'}`)}</span>
      <span class="sp"></span>
      <button class="pub" data-a="publish" ${n ? '' : 'disabled'}>⇪ Publish to GitHub</button>
      <button data-a="export" ${n + pubN ? '' : 'disabled'}>⤓ Export</button>
      <button data-a="token">🔑</button>
      <button data-a="exit">Exit</button>`;
  }
  drawBar();
  bar.onclick = e => {
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
    if (a === 'exit') { set(LS_ON, null); location.href = location.pathname + location.hash; }
    if (a === 'export') exportFile();
    if (a === 'token') askToken();
    if (a === 'publish') publish();
  };

  /* ---------- editor modal ---------- */
  function modal(html){
    const ov = document.createElement('div'); ov.className = 'ed-ov';
    ov.innerHTML = `<div class="ed-box" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(ov);
    const close = () => { ov.remove(); document.removeEventListener('keydown', k); };
    const k = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', k);
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-x]')) close(); });
    return { ov, close };
  }

  function openEditor(kind, id){
    const isP = kind === 'proverbs';
    const cur = isP ? PROV.get(id) : RIDD.get(id), o = ORIG[kind][id];
    const curText = (isP ? cur.lines : cur.q).join('\n');
    const origText = (isP ? o.lines : o.q).join('\n');
    const changed = !!effective(kind, id);
    const field = (label, key, val, ta) => `<label>${label}</label>` + (ta
      ? `<textarea rows="${Math.max(2, String(val).split('\n').length + 1)}" data-f="${key}" ${key === 'text' || key === 'ans' ? 'lang="ti"' : 'lang="en" class="en-in"'}>${esc(val)}</textarea>`
      : `<input data-f="${key}" ${key === 'ans' ? 'lang="ti"' : 'lang="en" class="en-in"'} value="${esc(val)}">`);
    const { ov, close } = modal(`
      <h3>✎ ${isP ? 'Proverb' : 'Riddle'} № ${esc(id)}</h3>
      <p>Fix the spelling or the translation. Put each line of a multi-line ${isP ? 'proverb' : 'riddle'} on its own line.</p>
      ${field(isP ? 'Proverb' : 'Riddle', 'text', curText, true)}
      ${field('English translation', 'en', isP ? cur.en || '' : cur.qe || '', true)}
      ${isP ? '' : field('Answer · መልሲ', 'ans', cur.a) + field('Answer in English', 'ae', cur.ae || '') + field('Explanation (why the answer fits)', 'ex', cur.ex || '', true)}
      ${changed ? `<label>Original</label><div class="orig">${esc(origText)}${isP ? '' : '\n→ ' + esc(o.a)}\n${esc(isP ? o.en : o.qe)}${isP ? '' : '\n→ ' + esc(o.ae)}</div>` : ''}
      <div class="row">
        ${changed ? '<button class="btn" data-a="revert">↺ Undo fix</button>' : ''}
        <button class="btn" data-x>Cancel</button>
        <button class="btn primary" data-a="save">Save</button>
      </div>`);
    const ta = ov.querySelector('[data-f=text]'); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
    const val = k => ov.querySelector(`[data-f=${k}]`)?.value.replace(/\s+/g, ' ').trim() ?? '';
    ov.querySelector('.ed-box').addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      if (a === 'save') {
        const lines = ta.value.split('\n').map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
        if (!lines.length) { ta.focus(); return; }
        const v = isP ? { lines, en: val('en') } : { q: lines, a: val('ans'), qe: val('en'), ae: val('ae'), ex: val('ex') };
        if (same(kind, v, o)) { delete local[kind][id]; if (published[kind][id]) local[kind][id] = structuredClone(o); }
        else local[kind][id] = v;
        commitLocal(kind, id); close(); toast('Saved. Publish when ready');
      }
      if (a === 'revert') {
        delete local[kind][id];
        if (published[kind][id]) local[kind][id] = structuredClone(o);  // un-publish on next publish
        commitLocal(kind, id); close(); toast('Back to the original');
      }
    });
    ov.querySelectorAll('textarea').forEach(t => t.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) ov.querySelector('[data-a=save]').click(); }));
  }
  function commitLocal(kind, id){ set(LS_EDITS, local); applyOne(kind, id); drawBar(); EDIT.onChange?.(kind, id); }

  /* ---------- publishing ---------- */
  function merged(){
    const out = { proverbs: { ...published.proverbs }, riddles: { ...published.riddles } };
    for (const kind of ['proverbs', 'riddles']) for (const [id, v] of Object.entries(local[kind])) {
      const o = ORIG[kind][id];   // undefined when that data isn't loaded on this page
      const isOrig = same(kind, v, o);
      if (isOrig) delete out[kind][id]; else out[kind][id] = v;
    }
    const sortObj = m => Object.fromEntries(Object.entries(m).sort((a, b) => +a[0] - +b[0]));
    return { proverbs: sortObj(out.proverbs), riddles: sortObj(out.riddles) };
  }
  function fileText(data){
    return `// Spelling fixes made with edit mode (open the site with ?edit). Applied over the OCR text at load.\nwindow.CORRECTIONS = ${JSON.stringify(data, null, 2)};\n`;
  }
  function exportFile(){
    const blob = new Blob([fileText(merged())], { type: 'text/javascript' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = FILE; a.click();
  }
  const b64 = s => { const bytes = new TextEncoder().encode(s); let bin = ''; bytes.forEach(b => bin += String.fromCharCode(b)); return btoa(bin); };

  function askToken(then){
    const { ov, close } = modal(`
      <h3>🔑 GitHub access token</h3>
      <p>Publishing saves your fixes to <b>${REPO}</b>. Create a fine-grained token at
      <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">github.com/settings/personal-access-tokens/new</a>:
      under <i>Repository access</i> choose <b>Only select repositories → quotes</b>, and under <i>Permissions</i> set <b>Contents: Read and write</b>.
      Paste it below. It is kept only in this browser.</p>
      <label>Token</label><input type="password" data-f="tok" autocomplete="off" placeholder="github_pat_…" value="${esc(get(LS_TOKEN, '') || '')}">
      <div class="row">
        ${get(LS_TOKEN, '') ? '<button class="btn" data-a="forget">Forget token</button>' : ''}
        <button class="btn" data-x>Cancel</button><button class="btn primary" data-a="ok">Save token</button>
      </div>`);
    ov.querySelector('.ed-box').addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'forget') { set(LS_TOKEN, null); close(); toast('Token removed'); }
      if (a === 'ok') {
        const v = ov.querySelector('[data-f=tok]').value.trim(); if (!v) return;
        set(LS_TOKEN, v); close(); then?.();
      }
    });
  }

  async function publish(){
    const token = get(LS_TOKEN, '');
    if (!token) return askToken(publish);
    const n = count();
    drawBar('Publishing…');
    const api = `https://api.github.com/repos/${REPO}/contents/${FILE}`;
    const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    try {
      // read the live file first, so fixes published from another device are kept
      const cur = await fetch(`${api}?ref=${BRANCH}`, { headers, cache: 'no-store' });
      let sha;
      if (cur.ok) {
        const j = await cur.json(); sha = j.sha;
        const txt = new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g, '')), c => c.charCodeAt(0)));
        const m = txt.match(/window\.CORRECTIONS\s*=\s*([\s\S]*?);\s*$/);
        if (m) { const live = JSON.parse(m[1]); Object.assign(published.proverbs, live.proverbs || {}); Object.assign(published.riddles, live.riddles || {}); }
      } else if (cur.status !== 404) throw new Error(cur.status === 401 ? 'The token was not accepted' : `GitHub said ${cur.status}`);
      const data = merged();
      const ids = [...Object.keys(local.proverbs).map(i => '#' + i), ...Object.keys(local.riddles).map(i => 'riddle ' + i)];
      const res = await fetch(api, { method: 'PUT', headers, body: JSON.stringify({
        message: `Fix spelling: ${ids.slice(0, 6).join(', ')}${ids.length > 6 ? ` and ${ids.length - 6} more` : ''}`,
        content: b64(fileText(data)), branch: BRANCH, ...(sha ? { sha } : {})
      }) });
      if (!res.ok) throw new Error(res.status === 401 || res.status === 403 ? 'The token was not accepted, or it can\'t write to this repo' : res.status === 409 ? 'The file changed meanwhile. Try again' : `GitHub said ${res.status}`);
      published.proverbs = data.proverbs; published.riddles = data.riddles;
      window.CORRECTIONS = published;
      local = { proverbs: {}, riddles: {} }; set(LS_EDITS, local);
      drawBar(`✓ Published ${n} fix${n > 1 ? 'es' : ''}. The live site updates in about a minute`);
    } catch (err) {
      drawBar(`<span class="err">✕ ${esc(err.message)}</span>`);
    }
  }

  function toast(m){ (window.toast || (() => {}))(m); }
})();
