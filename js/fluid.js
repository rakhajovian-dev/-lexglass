/*!
 * LexGlass — js/fluid.js
 * 1) Fluid background: 4 blob organik di canvas 2D resolusi rendah (+ blur CSS)
 * 2) Parallax scroll + pointer drift (rAF, ~30fps, nonaktif bila prefers-reduced-motion)
 * 3) Fluid glass: caustic mengikuti pointer, rim bergeser saat scroll, refraction SVG (Chromium)
 * 4) Liquid pill untuk navigasi (menu desktop & bottom nav)
 * Tanpa dependensi. Tidak menyentuh KAMUS / js/data/batch-*.js.
 */
(() => {
  'use strict';

  const root = document.documentElement;
  const TAU = Math.PI * 2;
  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  const conn = navigator.connection || {};
  const lite = !!conn.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2);

  root.classList.add('fx-on');

  /* ---------- 1. Deteksi refraction backdrop (Chromium saja) ---------- */
  (() => {
    const ua = navigator.userAgent;
    const brands = ((navigator.userAgentData || {}).brands || []).map(b => b.brand);
    const chromium = brands.includes('Chromium') ||
      (/Chrome\/\d+/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua));
    let ok = false;
    try { ok = CSS.supports('backdrop-filter', 'url(#lg-refract) blur(1px)'); } catch (e) {}
    // Safari / Firefox / Chrome iOS: tetap blur+saturate bersih (tanpa url())
    if (chromium && ok && !lite) root.classList.add('refract');
  })();

  /* ---------- 2. Konfigurasi tema & blob ---------- */
  const THEMES = {
    comfort: { comp: 'screen',      k: 0.55, meta: '#091d30' },   // Deep Ocean
    mist:    { comp: 'source-over', k: 0.46, meta: '#dce9f4' }    // Soft Mist
  };
  const theme = () => THEMES[root.dataset.theme] || THEMES.comfort;
  const metaTheme = document.querySelector('meta[name="theme-color"]');

  // x,y = posisi dasar (0..1) · r = radius relatif · a = intensitas puncak
  // ox/oy = amplitudo orbit · s = kecepatan (siklus/detik, sangat lambat) · d = kedalaman parallax
  const BLOBS = [
    { rgb: '3,95,141',    x: .18, y: .18, r: .62, a: .85, ox: .10, oy: .08, s: .050, d: .55, ph: 0.0 },
    { rgb: '75,156,211',  x: .86, y: .30, r: .50, a: .52, ox: .09, oy: .12, s: .043, d: .90, ph: 1.7 },
    { rgb: '16,137,198',  x: .30, y: .82, r: .58, a: .68, ox: .12, oy: .07, s: .037, d: .40, ph: 3.1 },
    { rgb: '59,130,246',  x: .80, y: .88, r: .46, a: .40, ox: .08, oy: .10, s: .055, d: 1.15, ph: 4.6 }
  ];
  const N = 7;                 // titik kontur per blob
  const STATIC_T = 14;         // frame diam untuk reduced-motion

  const st = { sy: 0, tsy: 0, px: 0, py: 0, tpx: 0, tpy: 0, vel: 0, k: 1 };

  /* ---------- 3. Canvas fluid ---------- */
  const cv = $('fluid');
  const ctx = cv && cv.getContext ? cv.getContext('2d') : null;
  let W = 0, H = 0, lastVW = 0, lastVH = 0, maxScroll = 1;

  function updMax() { maxScroll = Math.max(1, root.scrollHeight - innerHeight); }

  function resize(force) {
    if (!ctx) return;
    const vw = innerWidth, vh = innerHeight;
    // abaikan perubahan tinggi kecil (address bar mobile naik/turun)
    if (!force && vw === lastVW && Math.abs(vh - lastVH) < 120) return;
    lastVW = vw; lastVH = vh;
    const S = lite ? 8 : 6;
    W = Math.max(48, Math.round(vw / S));
    H = Math.max(48, Math.round(vh / S));
    cv.width = W; cv.height = H;
    if (!running) draw(STATIC_T);
  }

  function blobPath(pts) {
    const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const m0 = mid(pts[n - 1], pts[0]);
    ctx.beginPath();
    ctx.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) {
      const p = pts[i], m = mid(p, pts[(i + 1) % n]);
      ctx.quadraticCurveTo(p[0], p[1], m[0], m[1]);
    }
    ctx.closePath();
  }

  function draw(t) {
    if (!ctx) return;
    const th = theme();
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = th.comp;
    const big = Math.max(W, H);
    for (const b of BLOBS) {
      const cx = (b.x + Math.cos(TAU * b.s * t + b.ph) * b.ox + st.px * .035 * b.d) * W;
      const cy = (b.y + Math.sin(TAU * b.s * t * 1.13 + b.ph) * b.oy + (.5 - st.sy) * .22 * b.d + st.py * .03 * b.d) * H;
      const R = big * b.r * .55;
      const pts = [];
      for (let i = 0; i < N; i++) {
        const a = i / N * TAU + Math.sin(t * .07 + b.ph) * .6;
        // morphing lembut: dua gelombang dengan fase berbeda per titik
        const w = .84 + .12 * Math.sin(t * .55 + i * 2.1 + b.ph) + .06 * Math.sin(t * .91 + i * 3.3 + b.ph * 1.3);
        pts.push([cx + Math.cos(a) * R * w, cy + Math.sin(a) * R * w * .9]);
      }
      const A = b.a * th.k * st.k;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.08);
      g.addColorStop(0,   'rgba(' + b.rgb + ',' + A.toFixed(3) + ')');
      g.addColorStop(.55, 'rgba(' + b.rgb + ',' + (A * .5).toFixed(3) + ')');
      g.addColorStop(1,   'rgba(' + b.rgb + ',0)');
      ctx.fillStyle = g;
      blobPath(pts);
      ctx.fill();
    }
  }

  /* ---------- 4. Loop (throttle ~30fps, jeda saat tab tersembunyi) ---------- */
  let running = false, raf = 0, last = 0;
  const FRAME = lite ? 50 : 33;

  function tick(ts) {
    raf = requestAnimationFrame(tick);
    if (ts - last < FRAME) return;
    const dt = Math.min(.12, (ts - last) / 1000);
    last = ts;
    step(ts, dt);
  }
  function step(ts, dt) {
    const k = 1 - Math.exp(-dt * 3.2);
    st.sy = lerp(st.sy, st.tsy, k);
    st.px = lerp(st.px, st.tpx, k);
    st.py = lerp(st.py, st.tpy, k);
    st.vel *= Math.exp(-dt * 3);
    draw(ts / 1000);
    rim();
    refract(ts, dt);
  }
  function start() { if (running || mqReduce.matches || document.hidden) return; running = true; last = 0; raf = requestAnimationFrame(tick); }
  function stop()  { running = false; cancelAnimationFrame(raf); }

  function applyMotionPref() {
    if (mqReduce.matches) {
      stop();
      st.sy = st.px = st.py = st.tsy = st.tpx = st.tpy = 0;
      root.style.removeProperty('--rim-shift');
      draw(STATIC_T);                       // satu frame diam, tanpa animasi
    } else {
      start();
    }
  }

  /* ---------- 5. Input: scroll & pointer (pasif, hanya menyimpan target) ---------- */
  let lastY = scrollY;
  addEventListener('scroll', () => {
    if (mqReduce.matches) return;
    st.tsy = clamp(scrollY / maxScroll, 0, 1);
    st.vel += Math.abs(scrollY - lastY) * .25;
    lastY = scrollY;
  }, { passive: true });

  let cPend = null, cRaf = 0;
  function caustic(e) {
    if (mqReduce.matches) return;
    const t = e.target;
    const g = t && t.closest ? t.closest('.glass') : null;
    if (!g) return;
    cPend = { g, x: e.clientX, y: e.clientY };
    if (cRaf) return;
    cRaf = requestAnimationFrame(() => {
      cRaf = 0;
      const p = cPend, r = p.g.getBoundingClientRect();
      p.g.style.setProperty('--mx', (p.x - r.left).toFixed(0) + 'px');
      p.g.style.setProperty('--my', (p.y - r.top).toFixed(0) + 'px');
    });
  }
  addEventListener('pointermove', e => {
    if (!mqReduce.matches) {
      st.tpx = clamp(e.clientX / innerWidth * 2 - 1, -1, 1);
      st.tpy = clamp(e.clientY / innerHeight * 2 - 1, -1, 1);
      st.vel += Math.hypot(e.movementX || 0, e.movementY || 0) * .5;
    }
    caustic(e);
  }, { passive: true });
  addEventListener('pointerdown', caustic, { passive: true });
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') st.tpx = st.tpy = 0; }, { passive: true });
  root.addEventListener('pointerleave', () => { st.tpx = st.tpy = 0; });

  /* ---------- 6. Rim bergeser pelan mengikuti scroll/pointer ---------- */
  let rimDeg = 0;
  function rim() {
    const d = Math.sin(st.sy * TAU * 1.5) * 16 + st.px * 7;
    if (Math.abs(d - rimDeg) > .5) {
      rimDeg = d;
      root.style.setProperty('--rim-shift', d.toFixed(1) + 'deg');
    }
  }

  /* ---------- 7. Refraction: skala 4–10 merespons kecepatan gerak ---------- */
  const fT = $('lgT'), fD = $('lgD');
  let curScale = 6, lastAttr = 0, lastBF = '', lastScale = '';
  function refract(ts, dt) {
    if (!fT || !fD || !root.classList.contains('refract')) return;
    const target = 4 + Math.min(6, st.vel * .08);          // 4..10
    curScale = lerp(curScale, target, 1 - Math.exp(-dt * 6));
    if (ts - lastAttr < 66) return;                          // maks ~15x/detik
    lastAttr = ts;
    const s = curScale.toFixed(1);
    if (s !== lastScale) { lastScale = s; fD.setAttribute('scale', s); }
    const f1 = (0.010 + st.sy * 0.006).toFixed(4);
    const bf = f1 + ' ' + (f1 * 1.45).toFixed(4);
    if (bf !== lastBF) { lastBF = bf; fT.setAttribute('baseFrequency', bf); }
  }

  /* ---------- 8. Liquid pill ---------- */
  function setupPill(box) {
    if (!box) return;
    const pill = box.querySelector('.pill');
    if (!pill) return;
    let hidden = true, snapNext = true, queued = 0;

    const apply = snap => {
      const on = box.querySelector('button.on');
      if (!on || !box.offsetWidth) { pill.style.opacity = '0'; hidden = true; return; }
      const needSnap = snap || hidden;
      if (needSnap && pill.classList.contains('ready')) pill.classList.remove('ready');
      pill.style.opacity = '1';
      pill.style.width = on.offsetWidth + 'px';
      pill.style.height = on.offsetHeight + 'px';
      pill.style.transform = 'translate3d(' + on.offsetLeft + 'px,' + on.offsetTop + 'px,0)';
      hidden = false;
      if (!pill.classList.contains('ready')) {
        void pill.offsetWidth;                               // commit posisi tanpa transisi
        requestAnimationFrame(() => pill.classList.add('ready'));
      }
    };
    const schedule = snap => {
      snapNext = snapNext || snap;
      if (queued) return;
      queued = requestAnimationFrame(() => { queued = 0; const s = snapNext; snapNext = false; apply(s); });
    };

    new MutationObserver(m => { if (m.some(x => x.target !== pill)) schedule(false); })
      .observe(box, { subtree: true, attributes: true, attributeFilter: ['class'] });
    if (window.ResizeObserver) new ResizeObserver(() => schedule(true)).observe(box);
    addEventListener('resize', () => schedule(true), { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => schedule(true));
    schedule(true);
  }

  /* ---------- 9. Init ---------- */
  setupPill($('menu'));
  setupPill($('bnav'));

  new MutationObserver(() => {
    if (metaTheme) metaTheme.content = theme().meta;
    if (!running) draw(STATIC_T);
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  if (metaTheme) metaTheme.content = theme().meta;

  if (ctx) {
    updMax();
    resize(true);
    if (window.ResizeObserver) new ResizeObserver(updMax).observe(document.body);
    let rt = 0;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { resize(false); updMax(); }, 140); }, { passive: true });
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : applyMotionPref(); });
    if (mqReduce.addEventListener) mqReduce.addEventListener('change', applyMotionPref);
    else if (mqReduce.addListener) mqReduce.addListener(applyMotionPref);
    applyMotionPref();
  }

  // API kecil (opsional): window.LexFluid.setIntensity(0..1.2)
  window.LexFluid = {
    setIntensity(v) { st.k = clamp(+v || 0, 0, 1.2); if (!running) draw(STATIC_T); }
  };
})();
