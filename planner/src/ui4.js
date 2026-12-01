/* ============================================================
   GHS PLANNER: UI PART 4
   Display customization (accent, font, size, density, corners,
   sidebar, time format, Today layout), the spring-physics motion
   engine (scroll jelly, hero depth, liquid nav pill, trailing
   cursor light), and the rebuilt Settings page.
   ============================================================ */
const UI_DEF = { glow: true, glowStr: 100, glowSize: 520, glowLag: 60, style: 'glass', accent: '#3d434d', font: 'jakarta', scale: 100, density: 'comfortable', radius: 12, sidebar: 'full', h24: false, startView: 'today', weekends: true, fluid: 60, wpSpeed: 100, tint: 40,
  today: { alerts: true, due: true, tonight: true, coming: true, schedule: true, daycount: true } };
const uiP = () => { const u = Object.assign({}, UI_DEF, st().prefs.ui || {}); u.today = Object.assign({}, UI_DEF.today, (st().prefs.ui || {}).today || {}); return u; };
const ACCENTS = [['Graphite', '#3d434d'], ['Cardinal', '#c8102e'], ['Ocean', '#1c64d8'], ['Teal', '#0c8599'], ['Forest', '#2b8a3e'], ['Amber', '#c2410c'], ['Violet', '#7048e8'], ['Rose', '#d6336c']];
const FONTS = { jakarta: ['Plus Jakarta Sans', 'Plus+Jakarta+Sans:wght@400;500;600;700;800'], inter: ['Inter', 'Inter:wght@400;500;600;700;800'], manrope: ['Manrope', 'Manrope:wght@400;500;600;700;800'], dm: ['DM Sans', 'DM+Sans:wght@400;500;600;700;800'], plex: ['IBM Plex Sans', 'IBM+Plex+Sans:wght@400;500;600;700'], schibsted: ['Schibsted Grotesk', 'Schibsted+Grotesk:wght@400;500;600;700;800'], lexend: ['Lexend', 'Lexend:wght@400;500;600;700;800'], space: ['Space Grotesk', 'Space+Grotesk:wght@400;500;600;700'], nunito: ['Nunito', 'Nunito:wght@400;600;700;800'], pixelify: ['Pixelify Sans', 'Pixelify+Sans:wght@400;500;600;700'], mono: ['JetBrains Mono', 'JetBrains+Mono:wght@400;500;700;800'], fraunces: ['Fraunces', 'Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700'], system: ['System (SF Pro)', null] };
// UI styles: each is a full look. Picking one sets these, and everything stays tweakable afterwards.
const STYLES = {
  glass: { name: 'Liquid Glass', desc: 'Frosted panels over a live wallpaper', set: { accent: '#3d434d', font: 'jakarta', radius: 14 }, ap: { wp: { kind: 'preset', id: 'aurora' }, glass: 65 }, pv: ['linear-gradient(135deg,#5b2a86,#c8102e 55%,#f59f00)', 'rgba(255,255,255,.55)', 'none', '#3d434d', 10] },
  clean: { name: 'Clean', desc: 'Flat, quiet, nothing extra', set: { accent: '#3d434d', font: 'inter', radius: 10 }, ap: { wp: { kind: 'preset', id: 'none' } }, pv: ['#f6f6f4', '#fff', '0 0 0 1px #e3e3de', '#3d434d', 8] },
  brutal: { name: 'Neo-Brutal', desc: 'Thick outlines, hard shadows, loud orange', raw: true, set: { accent: '#f08a3a', font: 'lexend', radius: 10 }, ap: { wp: { kind: 'preset', id: 'none' } }, pv: ['#f4f1ea', '#fff', '3px 3px 0 #141414,0 0 0 2px #141414', '#f08a3a', 6] },
  pixel: { name: 'Pixel', desc: '8-bit type and square corners, like Red', raw: true, hfont: 'Silkscreen:wght@400;700', hname: 'Silkscreen', set: { accent: '#d7263d', font: 'pixelify', radius: 0 }, ap: { wp: { kind: 'preset', id: 'none' } }, pv: ['repeating-conic-gradient(#ece6da 0 25%,#f3efe6 0 50%) 0 0/10px 10px', '#fffdf8', '3px 3px 0 rgba(0,0,0,.25),0 0 0 2px #1a1416', '#d7263d', 0] },
  notebook: { name: 'Notebook', desc: 'Ruled paper, ink blue, serif headings', hfont: 'Fraunces:opsz,wght@9..144,500;9..144,700', hname: 'Fraunces', set: { accent: '#2f4fa2', font: 'dm', radius: 6 }, ap: { wp: { kind: 'preset', id: 'none' } }, pv: ['repeating-linear-gradient(#fbf8f1 0 8px,#d7e1f2 8px 9px)', '#fffefb', '0 1px 3px rgba(0,0,0,.12)', '#2f4fa2', 4] },
  terminal: { name: 'Terminal', desc: 'Monospace, green on black', theme: 'dark', set: { accent: '#3ddc84', font: 'mono', radius: 3 }, ap: { wp: { kind: 'preset', id: 'none' } }, pv: ['#0a0f0b', '#0e1510', '0 0 0 1px #1f3a28', '#3ddc84', 2] },
  soft: { name: 'Soft', desc: 'Round, pillowy, pastel', set: { accent: '#7c5cff', font: 'nunito', radius: 22 }, ap: { wp: { kind: 'preset', id: 'none' } }, pv: ['#f4f1fb', '#fff', '0 6px 16px rgba(90,70,160,.16)', '#7c5cff', 14] },
};
function pickStyle(id) {
  const S = STYLES[id]; if (!S) return;
  setUI(Object.assign({ style: id, myStyle: null }, S.set), true);
  setAppearance(Object.assign({}, S.ap), true);
  if (S.theme) Store.setPrefs({ theme: S.theme }, false, true); else if (st().prefs.theme === 'dark' && uiP().style !== 'terminal' && id !== 'terminal' && STYLES[id] && st().prefs._fromTerminal) Store.setPrefs({ theme: 'system', _fromTerminal: false }, false, true);
  if (S.theme) Store.setPrefs({ _fromTerminal: true }, false, true);
  refreshAppearanceUI(); render();
}
// ---------- your own presets: save the current look (style, colors, type, wallpaper, glass, motion, theme)
const LOOK_UI = ['style', 'accent', 'font', 'radius', 'density', 'tint', 'fluid', 'wpSpeed'];
const LOOK_AP = ['wp', 'glass', 'wpBlur', 'dim', 'parallax', 'motion', 'refract'];
const myStyles = () => st().prefs.myStyles || [];
function currentLook() { const u = uiP(), a = ap(); return { ui: Object.fromEntries(LOOK_UI.map(k => [k, u[k]])), ap: JSON.parse(JSON.stringify(Object.fromEntries(LOOK_AP.map(k => [k, a[k]])))), theme: st().prefs.theme }; }
function saveLook(name) { name = (name || '').trim().slice(0, 24) || `My look ${myStyles().length + 1}`; const L = Object.assign({ id: uid(), name }, currentLook()); Store.setPrefs({ myStyles: myStyles().concat([L]) }, false, true); setUI({ myStyle: L.id }, true); refreshAppearanceUI(); toast(`Saved "${name}"`); }
function applyLook(id) { const L = myStyles().find(x => x.id === id); if (!L) return; setUI(Object.assign({}, L.ui, { myStyle: id }), true); setAppearance(JSON.parse(JSON.stringify(L.ap)), true); if (L.theme) Store.setPrefs({ theme: L.theme }, false, true); refreshAppearanceUI(); render(); }
function updateLook(id) { const my = myStyles().map(x => x.id === id ? Object.assign({}, x, currentLook()) : x); Store.setPrefs({ myStyles: my }, false, true); refreshAppearanceUI(); toast('Preset updated'); }
function deleteLook(id) { if (ui.myDel !== id) { ui.myDel = id; refreshAppearanceUI(); setTimeout(() => { if (ui.myDel === id) { ui.myDel = null; refreshAppearanceUI(); } }, 4000); return; } ui.myDel = null; const L = myStyles().find(x => x.id === id); Store.setPrefs({ myStyles: myStyles().filter(x => x.id !== id) }, false, true); if (uiP().myStyle === id) setUI({ myStyle: null }, true); refreshAppearanceUI(); toast(`Deleted "${L ? L.name : 'preset'}"`); }
function pvTile(pv, acc, r, bgOverride) { const [bg, card, sh] = pv; r = Math.min(r, 14); return `<span class="spv" style="background:${bgOverride || bg}"><i style="background:${card};box-shadow:${sh};border-radius:${r}px"><b style="background:${h(acc)};border-radius:${Math.min(r, 6)}px"></b><u style="border-radius:${Math.min(r, 4)}px"></u><u style="width:60%;border-radius:${Math.min(r, 4)}px"></u></i></span>`; }
function styleTiles() {
  const u = uiP(), cur = u.myStyle ? null : u.style;
  const built = Object.entries(STYLES).map(([k, S]) => `<button class="styletile ${k === cur ? 'on' : ''}" data-act="ui-style" data-v="${k}" aria-pressed="${k === cur}">${pvTile(S.pv, S.pv[3], S.pv[4])}<span class="sn">${S.name}</span><span class="sd">${S.desc}</span></button>`);
  const mine = myStyles().map(L => { const base = STYLES[L.ui.style] || STYLES.glass, w = L.ap.wp || {}; const bg = w.kind === 'preset' && w.id !== 'none' && PRESETS[w.id] ? `url(${presetThumb(w.id)}) center/cover` : w.kind === 'asset' ? `url('/_blob/${h(w.id)}') center/cover` : null; const on = u.myStyle === L.id;
    return `<div class="stylewrap"><button class="styletile ${on ? 'on' : ''}" data-act="my-style" data-id="${h(L.id)}" aria-pressed="${on}">${pvTile(base.pv, L.ui.accent, L.ui.radius, bg)}<span class="sn">${h(L.name)}</span><span class="sd">Yours · ${h(base.name)} base</span></button>${on ? `<button class="btn sm stup" data-act="my-update" data-id="${h(L.id)}" title="Save your current tweaks into this preset">Update</button>` : ''}<button class="wpdel" data-act="my-del" data-id="${h(L.id)}" aria-label="Delete ${h(L.name)}">${ui.myDel === L.id ? 'Delete' : I('x')}</button></div>`; });
  return `<div class="stylegrid">${built.join('')}${mine.join('')}<button class="styletile savetile" data-act="style-save"><span class="spv">${I('plus')}</span><span class="sn">Save current look</span><span class="sd">Keeps your colors, font, wallpaper, glass and motion</span></button></div>
  <div class="stylesave" id="stylesave" hidden><input class="input" id="stylename" maxlength="24" placeholder="Name this look, like Exam season" aria-label="Preset name"><button class="btn sm pri" data-act="style-save-go">Save</button><button class="btn sm ghost" data-act="style-save-cancel">Cancel</button></div>`;
}
const DENSITY = { compact: { pad: 12, gap: 10, row: 6 }, comfortable: { pad: 16, gap: 14, row: 9 }, spacious: { pad: 22, gap: 20, row: 12 } };

// ---------- color helpers for the accent
const hexRgb = x => { x = x.replace('#', ''); if (x.length === 3) x = x.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(x.slice(i, i + 2), 16)); };
const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
const mixHex = (a, b, t) => { const A = hexRgb(a), B = hexRgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

function applyUI() {
  const u = uiP(), R = document.documentElement.style, B = document.body; if (!B) return;
  // accent: keep 4.5:1 on light panels and on dark panels by lightening for dark mode
  const SY = STYLES[u.style] || STYLES.glass; B.dataset.style = u.style || 'glass';
  let L1 = u.accent; if (!SY.raw) while (lum(hexRgb(L1)) > .18) L1 = mixHex(L1, '#000000', .12);
  let D1 = u.accent; while (lum(hexRgb(D1)) < .28) D1 = mixHex(D1, '#ffffff', .14);
  R.setProperty('--brand', `light-dark(${L1},${D1})`);
  R.setProperty('--brand-ink', `light-dark(${lum(hexRgb(L1)) > .4 ? '#141414' : '#ffffff'},${lum(hexRgb(D1)) > .45 ? '#111214' : '#ffffff'})`);
  R.setProperty('--brand-soft', `light-dark(${mixHex(L1, '#ffffff', .88)},${mixHex(D1, '#1a1b1f', .8)})`);
  // font
  const f = FONTS[u.font] || FONTS.jakarta; R.setProperty('--font', f[1] ? `'${f[0]}',system-ui,-apple-system,sans-serif` : `-apple-system,BlinkMacSystemFont,'SF Pro Text',system-ui,sans-serif`);
  if (f[1]) { let l = $('#fontlink'); if (!l) { l = document.createElement('link'); l.id = 'fontlink'; l.rel = 'stylesheet'; document.head.appendChild(l); } const href = `https://fonts.googleapis.com/css2?family=${f[1]}&display=swap`; if (l.href !== href) l.href = href; }
  // heading font (some styles pair a display face with the body font)
  if (SY.hfont) { let l = $('#hfontlink'); if (!l) { l = document.createElement('link'); l.id = 'hfontlink'; l.rel = 'stylesheet'; document.head.appendChild(l); } const href = `https://fonts.googleapis.com/css2?family=${SY.hfont.replace(/ /g, '+')}&display=swap`; if (l.href !== href) l.href = href; R.setProperty('--font-h', `'${SY.hname}',var(--font)`); } else R.setProperty('--font-h', 'var(--font)');
  // size, density, corners
  B.style.zoom = ''; ui.zoom = u.scale / 100; R.setProperty('--z', ui.zoom);
  const d = DENSITY[u.density] || DENSITY.comfortable; R.setProperty('--pad', d.pad + 'px'); R.setProperty('--gap', d.gap + 'px'); R.setProperty('--rowpad', d.row + 'px');
  R.setProperty('--r', u.radius + 'px'); R.setProperty('--r2', Math.round(u.radius * .7) + 'px'); R.setProperty('--r3', Math.round(u.radius * .55) + 'px');
  R.setProperty('--tp', Math.round(u.tint * .35) + '%');
  R.setProperty('--glowr', u.glowSize + 'px'); R.setProperty('--glowk', u.glow ? (u.glowStr / 100).toFixed(2) : '0');
  B.classList.toggle('slim', u.sidebar === 'icons');
  for (const k of Object.keys(UI_DEF.today)) B.classList.toggle('hide-' + k, !u.today[k]);
  C.setConfig({ h24: u.h24 });
  requestAnimationFrame(movePills);
}
function setUI(patch, persist) { st().prefs.ui = Object.assign({}, uiP(), patch); applyUI(); if (persist) Store.setPrefs({ ui: st().prefs.ui }, false, true); }

// ---------- spring motion engine
const F = { items: [], vel: 0, lastY: 0, lastT: 0, pill: {}, mx: innerWidth / 2, my: -200, tmx: innerWidth / 2, tmy: -200 };
const fluidAmt = () => stillMode() ? 0 : uiP().fluid / 100;
function fluidCollect() {
  F.items = $$('#view :is(.hero,.wkhd,.card,.wd,.group,.kpi,.mon,.tbar,.filters,.setnav)').filter(el => !el.closest('.drawer')).map(el => ({ el, x: 0, v: 0, f: 0 }));
  F.hero = $('#view .hero');
}
function onScrollFluid() {
  const t = performance.now(), y = window.scrollY, dt = Math.max(8, t - (F.lastT || t - 16));
  const v = (y - F.lastY) / dt * 16; F.vel = F.vel * .5 + v * .5; F.lastY = y; F.lastT = t;
}
function fluidStep() {
  const amt = fluidAmt(), R = document.documentElement.style;
  // trailing cursor light: follows the pointer on a soft spring
  const lag = uiP().glowLag / 100, k = stillMode() ? 1 : .025 + (1 - lag) * .4;
  F.mx += (F.tmx - F.mx) * k; F.my += (F.tmy - F.my) * k;
  R.setProperty('--mx', F.mx.toFixed(1) + 'px'); R.setProperty('--my', F.my.toFixed(1) + 'px');
  // decay scroll velocity when the wheel stops
  F.vel *= .9; if (Math.abs(F.vel) < .02) F.vel = 0;
  // jelly: each block lags the scroll by an amount that grows down the screen, then springs back with overshoot
  if (F.items.length) {
    const H = innerHeight, stiff = .09 + (1 - amt) * .1, damp = .74;
    for (const it of F.items) {
      if (!it.f) { const r = it.el.getBoundingClientRect(); it.f = .5 + Math.min(1.2, Math.max(0, r.top / H)); }
      const target = Math.max(-34, Math.min(34, F.vel * 1.15 * amt * it.f));
      it.v = it.v * damp + (target - it.x) * stiff; it.x += it.v;
      if (Math.abs(it.x) < .05 && Math.abs(it.v) < .05 && !target) { if (it.on) { it.el.style.transform = ''; it.on = false; it.f = 0; } continue; }
      it.on = true; const sq = 1 + Math.min(.025, Math.abs(it.v) * .0015);
      it.el.style.transform = `translate3d(0,${it.x.toFixed(2)}px,0) scale(${(2 - sq).toFixed(4)},${sq.toFixed(4)})`;
    }
  }
  // hero depth layer: drifts slower than the page and fades as you scroll
  if (F.hero) { const y = window.scrollY, dep = (ap().parallax / 100) * (amt ? 1 : 0); F.hero.style.translate = dep ? `0 ${(y * .35 * dep).toFixed(1)}px` : ''; F.hero.style.opacity = dep ? Math.max(0, 1 - y / 260).toFixed(3) : ''; }
  // liquid nav pills
  for (const p of Object.values(F.pill)) {
    if (!p.el || p.tx == null) continue;
    if (!amt || p.x == null) { Object.assign(p, { x: p.tx, y: p.ty, w: p.tw, hh: p.th, vx: 0, vy: 0 }); }
    else { const s = .16, d = .68; p.vx = p.vx * d + (p.tx - p.x) * s; p.vy = p.vy * d + (p.ty - p.y) * s; p.x += p.vx; p.y += p.vy; p.w += (p.tw - p.w) * .25; p.hh += (p.th - p.hh) * .25; }
    const st2 = Math.min(.45, (Math.abs(p.vx) + Math.abs(p.vy)) * .018 * (amt || 0));
    const sx = p.horiz ? 1 + st2 : 1 - st2 * .35, sy = p.horiz ? 1 - st2 * .35 : 1 + st2;
    p.el.style.transform = `translate(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px) scale(${sx.toFixed(3)},${sy.toFixed(3)})`; p.el.style.width = p.w + 'px'; p.el.style.height = p.hh + 'px';
  }
}
// called after every render and on resize: set pill targets
function movePills() {
  for (const [wrap, id, horiz] of [['.rail .nav', 'railpill', false], ['.bottom', 'tabpill', true]]) {
    const w = $(wrap), el = $('#' + id); if (!w || !el) continue;
    const on = $('[aria-current=page]', w), p = F.pill[id] || (F.pill[id] = { el, horiz, vx: 0, vy: 0 });
    p.el = el; if (!on || !w.offsetParent) { el.style.opacity = 0; continue; }
    el.style.opacity = 1; p.tx = on.offsetLeft; p.ty = on.offsetTop; p.tw = on.offsetWidth; p.th = on.offsetHeight;
    if (p.x == null) { p.x = p.tx; p.y = p.ty; p.w = p.tw; p.hh = p.th; }
  }
}

// ---------- settings building blocks (every control has a one-line description)
const sRow = (label, desc, control, wide) => `<div class="srow ${wide ? 'wide' : ''}"><div class="sl"><b>${label}</b><span>${desc}</span></div><div class="sc">${control}</div></div>`;
const sSlider = (ns, k, label, desc, min, max, unit, val, dis, step = 1) => `<div class="srow wide"><div class="sl"><b>${label}<em id="v-${k}">${val}${unit}</em></b><span>${desc}</span></div><div class="sc"><input type="range" min="${min}" max="${max}" step="${step}" value="${val}" data-${ns}="${k}" data-unit="${unit}" ${dis ? 'disabled' : ''} aria-label="${label}"></div></div>`;
const sToggle = (ns, k, label, desc, on, dis) => sRow(label, desc, `<label class="sw"><input type="checkbox" role="switch" data-${ns}c="${k}" ${on ? 'checked' : ''} ${dis ? 'disabled' : ''} aria-label="${label}"><i></i></label>`);
const sSeg = (act, label, desc, opts, cur) => sRow(label, desc, `<div class="seg" role="group" aria-label="${label}">${opts.map(([k, l]) => `<button data-act="${act}" data-v="${k}" aria-pressed="${cur === k}">${l}</button>`).join('')}</div>`);

function lookSection() {
  const u = uiP(), p = st().prefs;
  return `${sRow('Style', 'A complete look in one tap: colors, type, borders and shadows. You can still adjust everything below.', styleTiles(), true)}
  ${sSeg('pref-theme', 'Theme', 'Light, dark, or follow your Mac and iPhone.', [['system', 'System'], ['light', 'Light'], ['dark', 'Dark']], p.theme)}
  ${sRow('Accent color', 'Used for the active tab, buttons, letter-day badges and highlights.', `<div class="swatches">${ACCENTS.map(([n, c]) => `<button class="swatch ${u.accent.toLowerCase() === c ? 'on' : ''}" style="--s:${c}" data-act="ui-accent" data-v="${c}" aria-label="${n}" title="${n}"></button>`).join('')}<label class="swatch custom" title="Custom color"><input type="color" value="${h(u.accent)}" data-uic-color aria-label="Custom accent color"></label></div>`, true)}
  ${sRow('Font', 'The typeface for the whole app.', `<select class="input" data-uisel="font" style="max-width:220px">${Object.entries(FONTS).map(([k, [n]]) => `<option value="${k}" ${u.font === k ? 'selected' : ''}>${n}</option>`).join('')}</select>`)}
  ${sSlider('ui', 'scale', 'Display size', 'Scales text and controls together, like zooming the app in or out.', 80, 130, '%', u.scale, false, 5)}
  ${sSeg('ui-density', 'Density', 'How much breathing room cards, rows and lists get.', [['compact', 'Compact'], ['comfortable', 'Comfortable'], ['spacious', 'Spacious']], u.density)}
  ${sSlider('ui', 'radius', 'Corner roundness', 'From sharp, square corners to soft, rounded ones.', 0, 24, 'px', u.radius)}
  ${sSeg('ui-sidebar', 'Sidebar', 'Show labels, or shrink to icons for more room.', [['full', 'Labels'], ['icons', 'Icons only']], u.sidebar)}
  ${sSeg('ui-h24', 'Time format', 'How bell times and due times are written.', [['12', '1:30p'], ['24', '13:30']], u.h24 ? '24' : '12')}`;
}
function glassSection() {
  const a = ap(), u = uiP(), lib = a.library || [], cur = JSON.stringify(a.wp), hasWp = !(a.wp.kind === 'preset' && a.wp.id === 'none');
  const tile = (w, label, inner, extra = '') => `<div class="wptile ${JSON.stringify(w) === cur ? 'on' : ''}"><button data-act="wp-set" data-w="${h(JSON.stringify(w))}" aria-pressed="${JSON.stringify(w) === cur}" aria-label="Wallpaper: ${h(label)}">${inner}</button><span>${h(label)}</span>${extra}</div>`;
  const presets = Object.entries(PRESETS).map(([id, p]) => tile({ kind: 'preset', id }, p.name, id === 'none' ? '<i class="wpnone"></i>' : `<img alt="" src="${presetThumb(id)}">`));
  const ups = lib.map(x => { const w = x.kind === 'asset' ? { kind: 'asset', id: x.id, type: x.type } : { kind: 'local', key: x.key, type: x.type }; const src = x.kind === 'asset' ? '/_blob/' + x.id : ''; return tile(w, x.name || (x.type === 'video' ? 'Video' : 'Image'), x.type === 'video' ? `<video muted playsinline preload="metadata" ${src ? `src="${h(src)}#t=0.5"` : `data-local="${h(x.key)}"`}></video>` : src ? `<img alt="" src="${h(src)}">` : `<img alt="" data-local="${h(x.key)}">`, `<button class="wpdel" data-act="wp-del" data-k="${h(x.id || x.key)}" aria-label="Remove ${h(x.name || 'wallpaper')}">${ui.wpDel === (x.id || x.key) ? 'Delete' : I('x')}</button>`); });
  return `${sRow('Wallpaper', `Live presets move slowly. Upload a photo or a looping video (MP4 or WebM, up to 20 MB)${ui.assets ? '; uploads sync to your account' : '; uploads stay on this device'}.`, `<div class="wpgrid">${presets.join('')}${ups.join('')}<div class="wptile"><label class="wpup" tabindex="0">${I('plus')}<input type="file" id="wpfile" accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm" hidden></label><span>Upload</span></div></div>`, true)}
  ${sSlider('ap', 'glass', 'Liquid Glass', 'How see-through the sidebar, bars and cards are. 0 is solid.', 0, 100, '%', a.glass, !hasWp && !a.vibrancy)}
  ${sSlider('ui', 'tint', 'Glass tint', 'How much of the wallpaper\'s color bleeds into the glass.', 0, 100, '%', u.tint, !hasWp)}
  ${sSlider('ap', 'wpBlur', 'Wallpaper blur', 'Softens the wallpaper itself, behind everything.', 0, 30, 'px', a.wpBlur, !hasWp)}
  ${sSlider('ap', 'dim', 'Dim wallpaper', 'Fades the wallpaper toward the background color so text stays easy to read.', 0, 75, '%', a.dim, !hasWp)}
  ${sToggle('ap', 'refract', 'Lens refraction', IS_CHROMIUM ? 'Bends the wallpaper at the edges of the bars, like real glass.' : 'Only works in Chrome and the Mac app.', a.refract, !IS_CHROMIUM)}
  ${sToggle('ap', 'reduceT', 'Reduce transparency', 'Swaps glass for solid panels. Turns on by itself if your system setting is on.', a.reduceT)}
  ${document.body.classList.contains('desk') ? sToggle('ap', 'vibrancy', 'See-through window', 'Mac app: glass over your actual desktop instead of a wallpaper. Reloads the window.', a.vibrancy) : ''}`;
}
function motionSection() {
  const a = ap(), u = uiP(), rm = reducedMotion();
  return `${sToggle('ap', 'motion', 'Live motion', rm ? 'Your system has Reduce Motion on, so everything below stays still.' : 'Master switch for animation, parallax and springs.', a.motion)}
  ${sSlider('ui', 'fluid', 'Fluid motion', 'How springy things feel: cards lag and bounce as you scroll, the tab highlight squishes, the cursor light trails.', 0, 100, '%', u.fluid, !a.motion)}
  ${sSlider('ap', 'parallax', 'Parallax depth', 'How far the wallpaper and the page header drift behind the content when you scroll or move the pointer.', 0, 100, '%', a.parallax, !a.motion)}
  ${sToggle('uic2', 'glow', 'Cursor glow', 'The soft light that follows your pointer across glass panels. Only shows when Liquid Glass is above 0.', u.glow)}
  ${sSlider('ui', 'glowStr', 'Glow strength', 'How bright the light behind your cursor is.', 0, 200, '%', u.glowStr, !u.glow)}
  ${sSlider('ui', 'glowSize', 'Glow size', 'How wide the light spreads.', 200, 1000, 'px', u.glowSize, !u.glow, 20)}
  ${sSlider('ui', 'glowLag', 'Glow trail', 'How far the light lags behind your cursor. 0 sticks to it, 100 drifts slowly after it.', 0, 100, '%', u.glowLag, !u.glow)}
  ${sSlider('ui', 'wpSpeed', 'Wallpaper speed', 'How fast live wallpapers move. 0 freezes them.', 0, 200, '%', u.wpSpeed, !a.motion)}`;
}
function layoutSection() {
  const u = uiP(), t = u.today;
  return `${sRow('Open to', 'The view the app shows when you open it.', `<select class="input" data-uisel="startView" style="max-width:200px">${VIEWS.map(([k, l]) => `<option value="${k}" ${u.startView === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
  ${sToggle('uit', 'schedule', 'Today: schedule', 'The bell-by-bell list for today.', t.schedule)}
  ${sToggle('uit', 'alerts', 'Today: heads up', 'Early releases, days off, quarter ends and exams coming soon.', t.alerts)}
  ${sToggle('uit', 'due', 'Today: due today', 'Work you hand in today.', t.due)}
  ${sToggle('uit', 'tonight', 'Today: tonight', 'Work due next school day, with a time meter.', t.tonight)}
  ${sToggle('uit', 'coming', 'Today: coming up', 'Tests, quizzes and AP exams ahead.', t.coming)}
  ${sToggle('uit', 'daycount', 'School day count', 'Shows "Day 63 of 180" under the date.', t.daycount)}
  ${sToggle('ui', 'weekends', 'Weekends in Week view', 'Adds Saturday and Sunday below the school week.', u.weekends)}`;
}
function bindSettings(root) {
  $$('[data-ap]', root).forEach(i => { i.addEventListener('input', () => { $('#v-' + i.dataset.ap, root).textContent = i.value + i.dataset.unit; setAppearance({ [i.dataset.ap]: +i.value }, false); }); i.addEventListener('change', () => setAppearance({ [i.dataset.ap]: +i.value }, true)); });
  $$('[data-apc]', root).forEach(i => i.addEventListener('change', () => { setAppearance({ [i.dataset.apc]: i.checked }, true); refreshAppearanceUI(); }));
  $$('[data-ui]', root).forEach(i => { i.addEventListener('input', () => { $('#v-' + i.dataset.ui, root).textContent = i.value + i.dataset.unit; if (i.dataset.ui === 'scale') { cancelAnimationFrame(i._raf); i._raf = requestAnimationFrame(() => setUI({ scale: +i.value }, false)); } else { setUI({ [i.dataset.ui]: +i.value }, false); if (i.dataset.ui === 'glowStr') applyAppearance(); } }); i.addEventListener('change', () => { setUI({ [i.dataset.ui]: +i.value }, true); }); });
  $$('[data-uic]', root).forEach(i => i.addEventListener('change', () => { setUI({ [i.dataset.uic]: i.checked }, true); render(); }));
  $$('[data-uic2c]', root).forEach(i => i.addEventListener('change', () => { setUI({ [i.dataset.uic2c]: i.checked }, true); applyAppearance(); refreshAppearanceUI(); }));
  $$('[data-uitc]', root).forEach(i => i.addEventListener('change', () => { setUI({ today: Object.assign({}, uiP().today, { [i.dataset.uitc]: i.checked }) }, true); }));
  $$('[data-uisel]', root).forEach(i => i.addEventListener('change', () => setUI({ [i.dataset.uisel]: i.value }, true)));
  $$('[data-uic-color]', root).forEach(i => { i.addEventListener('input', () => setUI({ accent: i.value }, false)); i.addEventListener('change', () => { setUI({ accent: i.value }, true); refreshAppearanceUI(); }); });
  const sn = $('#stylename', root); sn && sn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); saveLook(sn.value); } if (e.key === 'Escape') { e.stopPropagation(); $('#stylesave', root).hidden = true; } });
  const f = $('#wpfile', root); f && f.addEventListener('change', () => { if (f.files[0]) uploadWallpaper(f.files[0]); f.value = ''; });
  const up = $('.wpup', root); up && up.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f.click(); } });
  $$('[data-local]', root).forEach(async el => { try { const b = await IDB.get(el.dataset.local); if (b) el.src = URL.createObjectURL(b); } catch (e) {} });
}
// appearance drawer + settings share these sections
function appearanceControls() { return `<h4 class="sh">Look</h4>${lookSection()}<h4 class="sh">Wallpaper and glass</h4>${glassSection()}<h4 class="sh">Motion</h4>${motionSection()}<h4 class="sh">Buddy</h4>${buddySection()}`; }
function refreshAppearanceUI() {
  const d = $('#apdrawer'); if (d) { const y = d.scrollTop; d.innerHTML = appearanceControls(); bindSettings(d); bindBuddy(d); d.scrollTop = y; }
  for (const [id, fn] of [['#set-look', lookSection], ['#set-glass', glassSection], ['#set-motion', motionSection], ['#set-layout', layoutSection], ['#set-buddy', buddySection]]) { const s = $(id); if (s) { s.innerHTML = fn(); bindSettings(s); bindBuddy(s); } }
}
function appearanceDrawer() { $('#drawer').innerHTML = `<div class="dh"><h2 id="drawer-t">Appearance</h2><span class="sp"></span><button class="iconbtn" data-act="close" aria-label="Close">${I('x')}</button></div><div class="db" id="apdrawer"></div>`; refreshAppearanceUI(); }

// ---------- Settings page
const SET_SECTIONS = [['look', 'Look'], ['glass', 'Wallpaper and glass'], ['motion', 'Motion'], ['buddy', 'Buddy'], ['layout', 'Layout'], ['study', 'Study hours'], ['events', 'Commitments'], ['classes', 'Classes'], ['calendar', 'Calendar'], ['mac', 'Mac app'], ['data', 'Data'], ['keys', 'Keyboard']];
function vPrefs() {
  const p = st().prefs, ev = events().filter(e => !e.taskId).sort((a, b) => a.title.localeCompare(b.title));
  const ruleTxt = e => { const r = e.rule || {}; const t = `${e.start ? C.fmtTime(C.toMin(e.start)) : ''}${e.end ? ' to ' + C.fmtTime(C.toMin(e.end)) : ''}`; if (r.type === 'once') return `${C.fmtDate(r.date)}, ${t}`; if (r.type === 'weekly') return `${(r.days || []).map(d => C.DOW[d]).join(', ')}, ${t}`; if (r.type === 'letter') return `Day ${(r.letters || []).join(', ')}, ${t}`; return t; };
  const D = ui.desktop, inApp = !!(D && D.tray);
  const sec = (id, title, body) => `<section class="card sset" id="s-${id}"><h3>${title}</h3>${body}</section>`;
  return `<div class="wkhd"><h1>Settings</h1></div>
  <div class="setwrap"><nav class="setnav" aria-label="Settings sections">${SET_SECTIONS.map(([k, l]) => `<button data-act="set-jump" data-k="${k}">${l}</button>`).join('')}</nav>
  <div class="setcol">
    ${sec('look', 'Look', `<div id="set-look"></div>`)}
    ${sec('glass', 'Wallpaper and glass', `<div id="set-glass"></div>`)}
    ${sec('motion', 'Motion', `<div id="set-motion"></div>`)}
    ${sec('buddy', 'Buddy', `<div id="set-buddy"></div>`)}
    ${sec('layout', 'Layout', `<div id="set-layout"></div>`)}
    ${sec('study', 'Study hours', `<p class="sdesc">When you're free after school. Auto-plan fills these windows, and the Tonight meter measures against them.</p>${[1, 2, 3, 4, 5, 6, 0].map(d => { const w = (p.study || {})[d] || {}; return `<div class="wkrow"><b>${C.DOW[d]}</b><input class="input" type="time" data-sw="${d}" data-k="start" value="${h(w.start || '')}" aria-label="${C.DOWL[d]} start"><input class="input" type="time" data-sw="${d}" data-k="end" value="${h(w.end || '')}" aria-label="${C.DOWL[d]} end"><button class="btn sm ghost" data-act="sw-clear" data-d="${d}" aria-label="Clear ${C.DOWL[d]}">${I('x')}</button></div>`; }).join('')}`)}
    ${sec('events', 'Commitments', `<p class="sdesc">Things outside class: driver's ed, tutoring, clubs, exam times. They block out time in your plan.</p>${ev.length ? ev.map(e => `<div class="evrow"><div><b>${h(e.title)}</b><div class="muted" style="font-size:13px">${h(e.cat ? e.cat + ' · ' : '')}${h(ruleTxt(e))}</div></div><span class="sp"></span><button class="btn sm" data-act="event" data-id="${h(e.id)}">Edit</button></div>`).join('') : ''}<button class="btn" data-act="new-event" style="margin-top:8px">Add commitment</button>`)}
    ${sec('classes', 'Classes', `<p class="sdesc">Color, name, teacher and room for each class. The letter-day grid comes from your Aspen schedule.</p>${C.allClasses().map(c => `<div class="clsrow"><input type="color" value="${h(c.color)}" data-cls="${h(c.id)}" data-k="color" aria-label="${h(c.short)} color"><input class="input" value="${h(c.name)}" data-cls="${h(c.id)}" data-k="name" aria-label="Name"><input class="input" value="${h(c.teacher)}" data-cls="${h(c.id)}" data-k="teacher" aria-label="Teacher"><input class="input rm" value="${h(c.room)}" data-cls="${h(c.id)}" data-k="room" aria-label="Room"></div>`).join('')}`)}
    ${sec('calendar', 'Calendar', `<p class="sdesc">Quarter dates decide when your P5 and P6 classes switch.</p>${C.quarters().map(q => `<div class="wkrow" style="grid-template-columns:48px 1fr 1fr"><b>Q${q.q}</b><input class="input" type="date" data-q="${q.q}" data-k="start" value="${q.start}" aria-label="Q${q.q} start"><input class="input" type="date" data-q="${q.q}" data-k="end" value="${q.end}" aria-label="Q${q.q} end"></div>`).join('')}
      ${sRow('Hide semester 2 lunch', 'Semester 2 lunch waves aren\'t posted yet, so the lunch split is hidden from Jan 22.', `<label class="sw"><input type="checkbox" role="switch" data-pref="hideLunchS2" ${p.hideLunchS2 ? 'checked' : ''} aria-label="Hide semester 2 lunch"><i></i></label>`)}
      ${sRow('Cardinal Kick-Off', 'Shows the 7:30 Kick-Off on early release days.', `<label class="sw"><input type="checkbox" role="switch" data-pref="kickoff" ${p.kickoff ? 'checked' : ''} aria-label="Cardinal Kick-Off"><i></i></label>`)}`)}
    ${sec('mac', 'Mac app', `${inApp ? `${sRow('Mac features', `Menu bar: ${h(ui.perms?.['menu-bar'] || 'off')} · Notifications: ${h(ui.perms?.notifications || 'off')} · Hotkey ⌥⇧N: ${h(ui.perms?.shortcuts || 'off')}`, `<button class="btn pri" data-act="perm-req">Enable</button> <button class="btn" data-act="perm-manage">Manage</button>`)}`
      : `<p class="sdesc">${ui.installState === 'available' ? 'Install for a menu bar countdown, notifications and a quick-add hotkey.' : ui.installState === 'installed' ? 'Installed. Open it from your Dock to use menu bar and notification features.' : 'In the Claude desktop app, choose Install as app from this artifact\'s menu.'}</p>${ui.installState === 'available' ? '<button class="btn pri" data-act="install">Install Mac app</button>' : ''}`}
      ${sRow('Share with the widget app', inApp ? (st().prefs.widgetShare ? `On. The GHS Schedule Mac widget can show your homework${ui.snapAt ? ' (last shared ' + C.fmtTime(C.mins(new Date(ui.snapAt))) + ')' : ''}.` : 'Lets the GHS Schedule Mac widget show what\'s due. Needs full access to write one small file on your Mac.') : 'Available in the installed Mac app.', inApp ? `<label class="sw"><input type="checkbox" role="switch" data-act="widget-share" ${st().prefs.widgetShare ? 'checked' : ''} aria-label="Share with the widget app"><i></i></label>` : '')}
      ${sRow('Block alerts', 'A notification 2 minutes before each class and lunch.', `<label class="sw"><input type="checkbox" role="switch" data-notify="blocks" ${p.notify.blocks ? 'checked' : ''} aria-label="Block alerts"><i></i></label>`)}
      ${sRow('Evening digest', 'One notification listing what\'s due next school day.', `<input class="input" type="time" data-notify="digestAt" value="${h(p.notify.digestAt || '20:00')}" style="max-width:130px" aria-label="Digest time"> <label class="sw"><input type="checkbox" role="switch" data-notify="digest" ${p.notify.digest ? 'checked' : ''} aria-label="Evening digest"><i></i></label>`)}
      ${sRow('Test-eve reminder', 'At 7pm the night before a test or quiz.', `<label class="sw"><input type="checkbox" role="switch" data-notify="testEve" ${p.notify.testEve ? 'checked' : ''} aria-label="Test-eve reminder"><i></i></label>`)}`)}
    ${sec('data', 'Data', `<p class="sdesc">${h(Store.syncText || '')}. ${tasks().length} tasks, ${events().length} events.</p><div class="rowx"><button class="btn" data-act="export">Copy backup</button><button class="btn" data-act="import-open">Import backup</button></div><div id="importbox" hidden style="margin-top:10px"><textarea class="input" id="importtxt" placeholder="Paste backup JSON"></textarea><button class="btn sm pri" data-act="import" style="margin-top:6px">Import</button></div>`)}
    ${sec('keys', 'Keyboard', helpHtml())}
  </div></div>`;
}

// ---------- per-class dashboard (#class-<id>)
function classesNow() { const q = C.quarterOf(TODAY()) || 2; const ids = []; Object.values(SCHOOL.GRID[q]).flat().forEach(id => { if (id && !ids.includes(id)) ids.push(id); }); return ids.sort((a, b) => C.cls(a).period - C.cls(b).period); }
function vClass() {
  const id = ui.clsId, c = C.cls(id), td = TODAY();
  if (!c || !SCHOOL.CLASSES[id]) return `<div class="empty">That class doesn't exist.</div>`;
  const nx = C.nextMeetings(id, td, 10, true), nextAfter = C.nextClass(id, td);
  const mine = tasks().filter(t => t.classId === id), open = mine.filter(t => !t.done).sort(byDue), done = mine.filter(t => t.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
  const nn = C.nowNext(NOW()); const inNow = nn.state === 'in' && nn.cur.kind === 'class' && nn.cur.classId === id;
  const status = inNow ? `In class now · ${Math.ceil(nn.left)} min left` : nx[0] ? (nx[0].date === td ? `Today at ${C.fmtTime(nx[0].start)}` : `Next: ${C.fmtDate(nx[0].date)} · Day ${nx[0].letter} · ${C.fmtTime(nx[0].start)}`) : 'No more meetings this year';
  const nextLbl = nextAfter ? `${C.fmtDate(nextAfter)} · Day ${letterOf(nextAfter)}` : '';
  const spent = mine.reduce((a, t) => a + (t.spent || 0), 0);
  const ap = SCHOOL.MILESTONES.filter(m => m.classId === id && m.date >= td);
  const byDate = {}; open.forEach(t => { (byDate[t.due || 'none'] = byDate[t.due || 'none'] || []).push(t); });
  const notes = ((st().prefs.classes || {})[id] || {}).notes || '';
  return `<div class="hero cls-hero" style="--c:${h(c.color)}"><h1><i class="cdot"></i>${h(c.name)}</h1>
    <p class="heroline"><span>${h(c.teacher)}</span><span class="dotsep">·</span><span>Room ${h(c.room)}</span><span class="dotsep">·</span><span>Period ${c.period}</span><span class="dotsep">·</span><b>${h(status)}</b></p></div>
  <div class="tdy">
    <div class="stackv">
      <section class="card addcard" style="--c:${h(c.color)}"><h3>New assignment${nextLbl ? `<span class="sp"></span><span class="muted" style="font-weight:500">Due next class: ${h(nextLbl)}</span>` : ''}</h3>
        <div class="qa inline"><label for="cqa" class="sr">New ${h(c.short)} assignment</label><input id="cqa" autocomplete="off" placeholder="Worksheet 3.5, read ch 6, quiz fri, essay dec 12 2h…" enterkeyhint="done"><button class="btn pri sm" data-act="cqa-add">Add</button></div>
        <div class="hintline" id="cqahint">Due next class unless you type a date like "fri", "dec 8", "next B day" or "in 2 classes".</div>
        <div class="rowx" style="margin-top:8px">${nx.filter(m => m.date > td).slice(0, 3).map((m, i) => `<button class="btn sm ${i === 0 ? '' : 'ghost'}" data-act="cqa-due" data-d="${m.date}">${i === 0 ? 'Next class' : C.fmtDate(m.date)} · ${m.letter}</button>`).join('')}</div>
      </section>
      <section class="card"><h3>Assignments<span class="sp"></span><span class="muted" style="font-weight:500">${open.length} open · ${C.fmtDur(open.reduce((a, t) => a + C.remaining(t), 0))}</span></h3>
        ${open.length ? Object.keys(byDate).sort().map(d => `<div class="dgrp"><div class="dlab">${d === 'none' ? 'No date' : `${h(C.fmtDate(d))}${letterOf(d) ? ' · Day ' + letterOf(d) : ''}${d === nextAfter ? ' · next class' : ''}`}</div><div class="list">${byDate[d].map(t => taskRow(t)).join('')}</div></div>`).join('') : `<div class="empty">Nothing open for ${h(c.short)}.</div>`}
        ${done.length ? `<details class="done"><summary>Completed (${done.length})</summary><div class="list">${done.slice(0, 30).map(t => taskRow(t)).join('')}</div></details>` : ''}
      </section>
    </div>
    <div class="stackv">
      <section class="card"><h3>Next classes</h3><div class="cdl">${nx.map(m => { const due = open.filter(t => t.due === m.date).length; return `<div class="cr"><i style="--c:${h(c.color)}"></i><div class="cm"><b>${h(C.fmtDate(m.date))}${m.date === td ? ' (today)' : ''}</b><span>Day ${m.letter} · ${C.fmtTime(m.start)}${m.rows.length > 1 ? ' · double block' : ''}</span></div><em>${due ? due + ' due' : ''}</em></div>`; }).join('') || '<div class="empty">No more meetings.</div>'}</div></section>
      ${ap.length ? `<section class="card"><h3>AP</h3><div class="cdl">${ap.map(m => cdCard(m.title, m.date, c.color, C.fmtTime(C.toMin(m.time)))).join('')}</div></section>` : ''}
      <section class="card"><h3>Notes</h3><textarea class="input" id="cnotes" placeholder="Rubric details, what the teacher said, links…" style="min-height:120px">${h(notes)}</textarea><div class="muted" style="font-size:12.5px;margin-top:6px">Saves as you type.</div></section>
      <section class="card"><h3>Stats</h3><dl class="kv"><dt>Completed</dt><dd>${done.length}</dd><dt>Time logged</dt><dd>${C.fmtDur(spent)}</dd><dt>Section</dt><dd>${h(c.code)}</dd><dt>S1 lunch</dt><dd>Wave ${c.wave} when it's your 12:00 class</dd></dl></section>
    </div>
  </div>`;
}
let _cqaDue = null;
function cqaParse() {
  const v = $('#cqa').value.trim(), id = ui.clsId; if (!v) return null;
  const p = C.parseQuick(v, TODAY());
  p.classId = id; if (p.dueDefault || p.dueFromClass || !p.due) p.due = C.nextClass(id, TODAY());
  if (_cqaDue) p.due = _cqaDue;
  if (/^(quiz|test|exam|unit test|essay|lab|lab report|project|reading|homework|hw|worksheet)$/i.test(p.title.trim())) p.title = `${C.cls(id).short} ${p.title.toLowerCase()}`;
  return p;
}
function cqaHint() { const el = $('#cqahint'); if (!el) return; const p = cqaParse(); if (!p) { el.className = 'hintline'; el.textContent = 'Due next class unless you type a date like "fri", "dec 8", "next B day" or "in 2 classes".'; return; } const hn = classMeetsHint(p.classId, p.due); el.className = 'hintline' + (hn && hn.warn ? ' warn' : ''); el.textContent = `${p.title} · ${C.TYPES[p.type].label} · ${C.fmtDur(p.est)} · due ${dueLabel(p)}${hn && hn.warn ? ' · ' + hn.text : ''}`; }
function cqaAdd() { const p = cqaParse(); if (!p) { $('#cqa').focus(); return; } _cqaDue = null; qaAdd(p); setTimeout(() => { const i = $('#cqa'); if (i) i.focus(); }, 30); }
after.cls = () => {
  const i = $('#cqa'); if (!i) return;
  i.addEventListener('input', cqaHint);
  i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); cqaAdd(); } });
  const n = $('#cnotes'); let t; n.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { const c = JSON.parse(JSON.stringify(st().prefs.classes || {})); c[ui.clsId] = Object.assign(c[ui.clsId] || {}, { notes: n.value }); Store.setPrefs({ classes: c }, false, true); }, 500); });
};

function railClasses() { const el = $('#clsnav'); if (!el) return; const ids = classesNow(); const key = ids.join() + ids.map(clsColor).join(); if (el.dataset.k !== key) { el.dataset.k = key; el.innerHTML = `<div class="clsh">Classes</div>${ids.map(id => `<button data-gocls="${h(id)}" title="${h(C.cls(id).name)}"><i class="cdot" style="--c:${h(clsColor(id))}"></i><span>${h(C.cls(id).short)}</span></button>`).join('')}`; } $$('[data-gocls]', el).forEach(b => b.toggleAttribute('aria-current', ui.view === 'cls' && b.dataset.gocls === ui.clsId)); }
