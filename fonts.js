// Lets readers choose the Ge'ez font used for proverbs and riddles.
(() => {
  const FONTS = [
    ['Brana', 'ብራና · Brana'],
    ['Abyssinica SIL', 'አቢሲኒካ · Abyssinica SIL'],
    ['Waldba Yebse', 'ዋልድባ · Waldba Yebse'],
    ['Ethiopic LeTewahedo', 'ለተዋሕዶ · LeTewahedo'],
    ['Menbere', 'መንበረ · Menbere'],
    ['Agbalumo', 'አግባሉሞ · Agbalumo'],
  ];
  let cur = 'Brana';
  try { const s = localStorage.getItem('tp_font'); if (FONTS.some(f => f[0] === s)) cur = s; } catch {}
  const apply = name => document.documentElement.style.setProperty('--pfont', `"${name}"`);
  apply(cur);
  document.addEventListener('DOMContentLoaded', () => {
    const sel = document.getElementById('fontSel'); if (!sel) return;
    sel.innerHTML = FONTS.map(([v, l]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${l}</option>`).join('');
    sel.onchange = () => { apply(sel.value); try { localStorage.setItem('tp_font', sel.value); } catch {} };
  });
})();
