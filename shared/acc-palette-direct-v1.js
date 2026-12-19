/* ACC Flow: surface the original two-colour controls at the top of each palette tab. */
(() => {
  'use strict';
  if (window.__accPaletteDirectV1 || !/^\/vrt-acc-flow-cost(?:\/|$)/i.test(location.pathname)) return;
  window.__accPaletteDirectV1 = true;
  const doc = document;
  const css = doc.createElement('style');
  css.textContent = `
    #vpPanel .acc-colour-mix { margin: 7px 0 11px; padding: 7px 8px;
      border: 1px solid rgba(100,116,139,.45); border-radius: 8px; }
    #vpPanel .acc-colour-mix .acc-mix-title { display:block; font-size:12px; font-weight:700; }
    #vpPanel .acc-colour-mix .acc-mix-tools { display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin:3px 0 5px; }
    #vpPanel .acc-colour-mix .acc-mix-tools button { min-height:34px; font-weight:650; }
    #vpPanel .acc-colour-mix .acc-mix-note { display:block; opacity:.82; margin-block:4px; font-size:11px; }
    #vpPanel .acc-colour-mix .acc-mix-card > button.fc { min-width:27px; min-height:27px; }
    #vpPanel .acc-colour-mix .acc-mix-preview { display:block; min-height:17px; border-radius:4px;
      border:1px solid rgba(100,116,139,.65); margin-top:5px; }
    html.vp-dark #vpPanel .acc-colour-mix .acc-mix-preview { filter:invert(1) hue-rotate(180deg); }
    #vpPanel .acc-colour-mix [aria-pressed=true].fc { outline:2px solid currentColor; outline-offset:1px; }
  `;
  doc.head.append(css);
  const make = (tag, name, text) => {
    const el = doc.createElement(tag);
    if (name) el.className = name;
    if (text) el.textContent = text;
    return el;
  };

  function decorate(panel) {
    if (panel.hidden || panel.querySelector('.acc-colour-mix')) return;
    const bgMix = panel.querySelector('button[data-a="mix"]');
    const mix = bgMix || panel.querySelector('button[data-a="tcmix"]');
    if (!mix) return;
    const base = mix.parentElement;
    const row = make('section', 'acc-colour-mix');
    const title = make('strong', 'acc-mix-title', bgMix ? '背景配色 · Background colours' : '按鈕／卡片配色 · Button & card colours');
    row.append(title);
    let swatches;
    let tools;
    if (bgMix) {
      tools = base;
      swatches = [...panel.querySelectorAll('.sw')].filter(el => el.querySelector('[data-c]'));
      // Keep the built-in palette state and actions; only move the controls.
      row.append(tools);
      swatches.forEach((el, i) => {
        const prev = el.previousElementSibling;
        if (i && prev?.classList.contains('swl')) row.append(prev);
        row.append(el);
      });
      mix.textContent = '＋ 加入第二色 · Mix';
    } else {
      const oldLabel = base.querySelector('span:first-child');
      oldLabel?.remove();
      tools = make('div', 'ty');
      tools.append(mix);
      const unmix = base.querySelector('[data-a="tcunmix"]');
      if (unmix) tools.append(unmix);
      for (const helper of base.querySelectorAll(':scope > span')) helper.remove();
      base.classList.add('acc-mix-card');
      row.append(tools, base);
      swatches = [base];
      mix.textContent = '＋ 加入第二色 · Mix';
    }
    tools.classList.add('acc-mix-tools');
    const armed = mix.classList.contains('on');
    mix.setAttribute('aria-pressed', String(armed));
    const state = typeof window.vrtPalette?.state === 'function' ? window.vrtPalette.state() : null;
    const all = swatches.flatMap(el => Array.from(el.querySelectorAll(bgMix ? 'button[data-c]' : 'button[data-sy="tc"]')));
    const selected = all.filter(b => bgMix ? [state?.c, state?.c2].filter(Boolean).includes(b.dataset.c) : b.classList.contains('on') && b.dataset.sv);
    const selectedSet = new Set(selected);
    for (const b of all) {
      b.setAttribute('aria-pressed', String(selectedSet.has(b) || (!selected.length && !(bgMix ? b.dataset.c : b.dataset.sv))));
      if (!bgMix && b.title) b.setAttribute('aria-label', b.title);
    }
    if (!selected.length && !armed) mix.disabled = true;
    const picks = selected.map(b => (bgMix ? b.querySelector('i')?.style.backgroundColor : b.style.backgroundColor) || '').filter(Boolean);
    if (picks.length >= 2) {
      const preview = make('span', 'acc-mix-preview');
      preview.setAttribute('role', 'img');
      preview.setAttribute('aria-label', '雙色漸層預覽 · Two-colour gradient preview');
      preview.style.background = 'linear-gradient(135deg,' + picks.join(',') + ')';
      row.append(preview);
    }
    if (bgMix) {
      for (const helper of tools.querySelectorAll(':scope > span')) helper.remove();
    }
    row.append(make('small', 'acc-mix-note', armed
      ? (bgMix ? '請點同一組的另一色（淺配淺、深配深）。' : '請點另一個色票。')
      : selected.length >= 2 ? '已混色。點單一色票可重新選色。'
      : '先選主色，再按「加入第二色」。'));
    panel.querySelector('.ptb')?.after(row);
  }

  function install() {
    const panel = doc.querySelector('#vpPanel');
    if (!panel) return false;
    new MutationObserver(() => decorate(panel)).observe(panel, {childList:true, attributes:true, attributeFilter:['hidden']});
    decorate(panel);
    return true;
  }
  if (!install()) {
    const observer = new MutationObserver(() => { if (install()) observer.disconnect(); });
    observer.observe(doc.body || doc.documentElement, {childList:true, subtree:true});
  }
})();
