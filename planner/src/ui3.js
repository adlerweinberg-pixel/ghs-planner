/* ============================================================
   GHS PLANNER: UI PART 3 (Appearance)
   Live wallpapers (canvas presets + uploaded image/video), pointer and
   scroll parallax, wallpaper-tinted Liquid Glass with a strength slider,
   Chromium lens refraction, specular light that follows the pointer,
   morphing nav pill, view-enter motion. Glass follows the Liquid Glass
   skill's rules adapted to CSS: heavy glass on navigation and controls,
   lighter frost on content, opaque fallback for Reduce Transparency.
   ============================================================ */
const APP_DEF = { wp: { kind: 'preset', id: 'aurora' }, glass: 65, wpBlur: 0, dim: 22, parallax: 45, motion: true, reduceT: false, refract: true, vibrancy: false, library: [] };
const ap = () => Object.assign({}, APP_DEF, st().prefs.appearance || {});
const mq = q => window.matchMedia && matchMedia(q).matches;
const reducedMotion = () => mq('(prefers-reduced-motion: reduce)');
const IS_CHROMIUM = 'userAgentData' in navigator;

// ---------- live preset wallpapers (original generative art, drawn on a small canvas and upscaled)
// blob: [color, radius (fraction of width), x-amplitude, y-amplitude, x-speed, y-speed, phase]
const PRESETS = {
  none: { name: 'None' },
  aurora: { name: 'Cardinal Aurora', bg: '#1b0d14', blobs: [['#c8102e', .55, .30, .22, .11, .07, 0], ['#ff5c72', .38, .35, .30, .08, .12, 2], ['#6d28d9', .5, .32, .25, .06, .09, 4], ['#f59f00', .28, .40, .35, .13, .05, 1]] },
  lake: { name: 'Night Lake', bg: '#07131f', blobs: [['#0c8599', .55, .30, .25, .07, .10, 0], ['#1c64d8', .48, .35, .28, .09, .06, 3], ['#2b8a3e', .32, .38, .30, .12, .08, 5], ['#74a9ff', .22, .42, .36, .10, .13, 2]] },
  dawn: { name: 'Dawn', bg: '#fbe9df', blobs: [['#ffb4a2', .58, .30, .24, .06, .09, 0], ['#ffd6a5', .45, .35, .30, .10, .07, 2], ['#cdb4db', .48, .32, .26, .08, .11, 4], ['#ff8fa3', .26, .40, .34, .12, .06, 1]] },
  mint: { name: 'Field Day', bg: '#e9f5ee', blobs: [['#8ce99a', .55, .32, .24, .07, .09, 1], ['#66d9e8', .45, .35, .30, .09, .06, 3], ['#ffe066', .30, .40, .32, .11, .08, 5], ['#b2f2bb', .40, .30, .28, .06, .12, 0]] },
  graphite: { name: 'Graphite Silk', bg: '#121316', blobs: [['#495057', .6, .30, .24, .05, .07, 0], ['#868e96', .35, .36, .30, .07, .05, 2], ['#343a40', .5, .34, .26, .06, .09, 4], ['#c8102e', .16, .42, .36, .09, .11, 1]] },
};
function paintPreset(cv, p, t) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height;
  x.globalCompositeOperation = 'source-over'; x.fillStyle = p.bg; x.fillRect(0, 0, W, H);
  for (const [col, r, ax, ay, fx, fy, ph] of p.blobs) {
    const cx = W * (.5 + ax * Math.sin(t * fx + ph)), cy = H * (.5 + ay * Math.cos(t * fy + ph * 1.3)), rr = W * r * (1 + .08 * Math.sin(t * .2 + ph));
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, col + 'e6'); g.addColorStop(1, col + '00');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
}
const _thumbs = {};
function presetThumb(id) { if (_thumbs[id]) return _thumbs[id]; const p = PRESETS[id]; if (!p.bg) return ''; const c = document.createElement('canvas'); c.width = 96; c.height = 64; paintPreset(c, p, 3); return (_thumbs[id] = c.toDataURL('image/png')); }

// ---------- local fallback storage for uploads when the assets capability isn't available
const IDB = {
  _db: null,
  open() { return this._db || (this._db = new Promise((res, rej) => { const r = indexedDB.open('ghs-planner', 1); r.onupgradeneeded = () => r.result.createObjectStore('wp'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); })); },
  async run(mode, fn) { const db = await this.open(); return new Promise((res, rej) => { const tx = db.transaction('wp', mode); const req = fn(tx.objectStore('wp')); tx.oncomplete = () => res(req && req.result); tx.onerror = () => rej(tx.error); }); },
  put(k, v) { return this.run('readwrite', s => s.put(v, k)); }, get(k) { return this.run('readonly', s => s.get(k)); }, del(k) { return this.run('readwrite', s => s.delete(k)); },
};

// ---------- wallpaper engine
const WP = { raf: 0, last: 0, src: '', url: null, tx: 0, ty: 0, cx: 0, cy: 0, px: 0, py: 0, tintAt: 0 };
async function wpSourceUrl(w) {
  if (w.kind === 'asset') return '/_blob/' + w.id;
  if (w.kind === 'local') { try { const b = await IDB.get(w.key); if (b) { if (WP.url) URL.revokeObjectURL(WP.url); WP.url = URL.createObjectURL(b); return WP.url; } } catch (e) {} return null; }
  return null;
}
async function setWallpaper() {
  const a = ap(), w = a.wp || APP_DEF.wp, key = JSON.stringify(w);
  const cv = $('#wpc'), img = $('#wpi'), vid = $('#wpv'); if (!cv) return;
  if (key === WP.src) return; WP.src = key;
  cv.hidden = img.hidden = vid.hidden = true; vid.pause(); vid.removeAttribute('src'); img.removeAttribute('src');
  if (w.kind === 'preset') { if (PRESETS[w.id] && PRESETS[w.id].bg) { cv.hidden = false; paintPreset(cv, PRESETS[w.id], 3); } }
  else {
    const url = await wpSourceUrl(w);
    if (!url) { cv.hidden = false; paintPreset(cv, PRESETS.aurora, 3); toast('That wallpaper is saved on another device. Showing Cardinal Aurora.'); }
    else if (w.type === 'video') { vid.hidden = false; vid.src = url; vid.onerror = () => toast("This browser can't play that video. Convert it to MP4 (H.264) and upload again."); if (!stillMode()) vid.play().catch(() => {}); }
    else { img.hidden = false; img.src = url; img.onerror = () => toast("Couldn't load that wallpaper"); }
  }
  WP.tintAt = 0; startWpLoop();
}
const stillMode = () => !ap().motion || reducedMotion();
function startWpLoop() { cancelAnimationFrame(WP.raf); WP.raf = requestAnimationFrame(wpFrame); }
function wpFrame(ts) {
  const a = ap(), cv = $('#wpc'), vid = $('#wpv'), mv = $('#wpm');
  if (!mv || document.hidden) { WP.raf = requestAnimationFrame(wpFrame); return; }
  if (!document.body.classList.contains('haswp')) { fluidStep(); Buddy.step(ts); WP.raf = requestAnimationFrame(wpFrame); return; }
  const still = stillMode();
  // live canvas preset at ~30fps
  const spd = uiP().wpSpeed / 100; WP.clock = (WP.clock || 3) + (still ? 0 : Math.min(50, ts - (WP.prevTs || ts)) / 1000 * spd); WP.prevTs = ts;
  if (!cv.hidden && !still && spd > 0 && ts - WP.last > 33) { const p = PRESETS[(a.wp || {}).id] || PRESETS.aurora; paintPreset(cv, p, WP.clock); WP.last = ts; }
  if (!vid.hidden) vid.playbackRate = Math.max(.25, Math.min(2, spd || .25));
  if (!vid.hidden) { if (still && !vid.paused) vid.pause(); if (!still && vid.paused && vid.readyState > 1) vid.play().catch(() => {}); }
  // parallax: pointer + scroll, smoothed
  const depth = still ? 0 : a.parallax / 100;
  const tx = -WP.px * 46 * depth, ty = -WP.py * 34 * depth - Math.min(innerHeight * .26, window.scrollY * .32) * depth;
  WP.cx += (tx - WP.cx) * .06; WP.cy += (ty - WP.cy) * .06;
  fluidStep(); Buddy.step(ts);
  mv.style.transform = `translate3d(${WP.cx.toFixed(2)}px,${WP.cy.toFixed(2)}px,0)`;
  // re-sample the glass tint every few seconds for live sources
  if (ts - WP.tintAt > (still ? 1e9 : 2500)) { WP.tintAt = ts; sampleTint(); }
  WP.raf = requestAnimationFrame(wpFrame);
}
function sampleTint() {
  const cv = $('#wpc'), img = $('#wpi'), vid = $('#wpv');
  const src = !cv.hidden ? cv : !img.hidden && img.complete && img.naturalWidth ? img : !vid.hidden && vid.readyState > 1 ? vid : null;
  if (!src) return;
  try {
    const c = sampleTint.c || (sampleTint.c = document.createElement('canvas')); c.width = c.height = 6; const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(src, 0, 0, 6, 6); const d = x.getImageData(0, 0, 6, 6).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
    const n = d.length / 4; document.documentElement.style.setProperty('--tint', `rgb(${r / n | 0} ${g / n | 0} ${b / n | 0})`);
  } catch (e) {}
}

// ---------- apply appearance (CSS variables + classes); no re-render needed
function applyAppearance() {
  const a = ap(), R = document.documentElement.style, B = document.body; if (!B) return;
  const hasWp = !(a.wp.kind === 'preset' && a.wp.id === 'none') && !a.vibrancy;
  const reduceT = a.reduceT || mq('(prefers-reduced-transparency: reduce)');
  const g = reduceT ? 0 : (hasWp || a.vibrancy ? a.glass / 100 : 0);
  R.setProperty('--g', g);
  R.setProperty('--chrome-a', (100 - g * 50).toFixed(1) + '%');   // nav, bars, drawers: the real glass
  R.setProperty('--card-a', (100 - g * 34).toFixed(1) + '%');     // content cards: frosted, text stays readable
  R.setProperty('--blk-a', (100 - g * 50).toFixed(1) + '%');      // rows inside cards: no extra blur (no nested glass)
  R.setProperty('--blur', (g * 28).toFixed(1) + 'px'); R.setProperty('--blur2', (g * 18).toFixed(1) + 'px');
  R.setProperty('--sat', (100 + g * 80).toFixed(0) + '%'); R.setProperty('--spec', (g * .26 * (uiP().glow ? uiP().glowStr / 100 : 0)).toFixed(3));
  R.setProperty('--wpblur', a.wpBlur + 'px'); R.setProperty('--dim', (a.dim / 100).toFixed(2));
  B.classList.toggle('haswp', hasWp); B.classList.toggle('glass', g > 0); B.classList.toggle('vibrant', !!a.vibrancy && B.classList.contains('desk'));
  B.classList.toggle('refract', g > 0 && a.refract && IS_CHROMIUM); B.classList.toggle('still', stillMode()); B.classList.toggle('reduceT', reduceT);
  setWallpaper();
}
function setAppearance(patch, persist) {
  const cur = ap(); st().prefs.appearance = Object.assign({}, cur, patch);
  applyAppearance();
  if (persist) { const vib = 'vibrancy' in patch; Store.setPrefs({ appearance: st().prefs.appearance }, false, true); if (vib) applyWindowOptions(); }
  if ('motion' in patch) render();
}

async function uploadWallpaper(file) {
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const isMovLike = /^(mov|m4v|qt)$/.test(ext) || /^video\/(quicktime|x-m4v)$/.test(file.type);
  const type = isMovLike || /^video\//.test(file.type) ? 'video' : /^image\//.test(file.type) ? 'image' : null;
  if (!type || (!isMovLike && !/^(image\/(png|jpeg|webp|gif)|video\/(mp4|webm))$/.test(file.type))) { toast('Use JPG, PNG, WebP, GIF, MP4, WebM or MOV'); return; }
  const upType = isMovLike ? 'video/mp4' : file.type;
  if (file.size > 20 * 1024 * 1024) { toast(`That file is ${(file.size / 1048576).toFixed(1)} MB. Max is 20 MB.`); return; }
  const name = file.name.replace(/\.[^.]+$/, '').slice(0, 28);
  const lib = (ap().library || []).slice();
  if (ui.assets) {
    toast(`Uploading ${name}…`);
    try {
      const r = await ui.assets.upload(file, { type: upType });
      lib.push({ kind: 'asset', id: r.id, type, name });
      setAppearance({ library: lib, wp: { kind: 'asset', id: r.id, type } }, true); refreshAppearanceUI(); toast(`${name} is your wallpaper`);
      return;
    } catch (e) { if (e && e.code === 'store_unavailable') { toast('Upload hiccup, try again'); return; } if (e && (e.code === 'too_large' || e.code === 'unsupported_type' || e.code === 'quota_or_state')) { toast(e.message || 'Upload refused'); return; } }
  }
  try { const key = 'wp-' + uid(); await IDB.put(key, file); lib.push({ kind: 'local', key, type, name }); setAppearance({ library: lib, wp: { kind: 'local', key, type } }, true); refreshAppearanceUI(); toast(`${name} saved on this device`); }
  catch (e) { toast('This view blocks storing files'); }
}
async function deleteWallpaper(k) {
  if (ui.wpDel !== k) { ui.wpDel = k; refreshAppearanceUI(); setTimeout(() => { if (ui.wpDel === k) { ui.wpDel = null; refreshAppearanceUI(); } }, 4000); return; }
  ui.wpDel = null; const a = ap(); const x = (a.library || []).find(l => (l.id || l.key) === k); if (!x) return;
  const lib = a.library.filter(l => l !== x); const isCur = (a.wp.id || a.wp.key) === k;
  setAppearance({ library: lib, wp: isCur ? APP_DEF.wp : a.wp }, true);
  try { if (x.kind === 'asset' && ui.assets) await ui.assets.delete(x.id); else if (x.kind === 'local') await IDB.del(x.key); } catch (e) {}
  refreshAppearanceUI(); toast(`Removed ${x.name || 'wallpaper'}`);
}

// pointer: parallax target, global specular light, hero stamp tilt
function onPointer(e) {
  const z = ui.zoom || 1; WP.px = e.clientX / innerWidth * 2 - 1; WP.py = e.clientY / innerHeight * 2 - 1;
  F.tmx = e.clientX / z; F.tmy = e.clientY / z;
  const s = $('.hero .stamp.lg'); if (s && !stillMode()) { const r = s.getBoundingClientRect(), dx = (e.clientX - r.left - r.width / 2) / 400, dy = (e.clientY - r.top - r.height / 2) / 400; s.style.transform = `perspective(400px) rotateY(${Math.max(-1, Math.min(1, dx)) * 14}deg) rotateX(${-Math.max(-1, Math.min(1, dy)) * 14}deg)`; }
}

// ---------- Mac window options: optional macOS vibrancy (see-through window)
async function applyWindowOptions() {
  const D = ui.desktop; if (!D || !D.window) return;
  const want = Object.assign({ titleBarStyle: 'hiddenInset', minWidth: 420, minHeight: 560 }, ap().vibrancy ? { vibrancy: 'under-window', visualEffectState: 'active' } : {});
  try { const o = await D.window.getOptions(); const ap2 = o.applied || {}; if (ap2.titleBarStyle !== want.titleBarStyle || (ap2.vibrancy || null) !== (want.vibrancy || null)) { const r = await D.window.setOptions(want); if (r.applied === 'next_open') toast('Quit and reopen the app to apply the window change'); } } catch (e) {}
}

async function initAssets() { try { ui.assets = await claude.use('assets'); } catch (e) { ui.assets = null; } if (ui.view === 'prefs' || $('#apdrawer')) refreshAppearanceUI(); }

// edge lens displacement map: the middle stays clear, the rim bends the background inward (how Apple's glass refracts)
function buildLens() {
  const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), ew = .22;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = (i + .5) / N, v = (j + .5) / N, dl = u, dr = 1 - u, dt = v, db = 1 - v;
    const mx = Math.min(dl, dr), my = Math.min(dt, db);
    const kx = mx < ew ? (1 - mx / ew) ** 2 : 0, ky = my < ew ? (1 - my / ew) ** 2 : 0;
    const o = (j * N + i) * 4; im.data[o] = 128 + (dl < dr ? 1 : -1) * kx * 127; im.data[o + 1] = 128 + (dt < db ? 1 : -1) * ky * 127; im.data[o + 2] = 128; im.data[o + 3] = 255;
  }
  x.putImageData(im, 0, 0); const fe = $('#lensmap'); if (fe) fe.setAttribute('href', c.toDataURL('image/png'));
}
