(() => {
  'use strict';

  /* Collegamenti social configurabili.
     TikTok: profilo ufficiale non verificato -> inserisci qui l'URL completo (https://www.tiktok.com/@...)
     e il pulsante si attiva da solo. */
  const SOCIAL = { tiktok: 'https://www.tiktok.com/@_chefinimondoeventi' };

  const tt = document.querySelector('[data-social="tiktok"]');
  if (tt && /^https:\/\/(www\.)?tiktok\.com\//.test(SOCIAL.tiktok)) {
    tt.href = SOCIAL.tiktok;
    tt.target = '_blank';
    tt.rel = 'noopener noreferrer';
    tt.removeAttribute('aria-disabled');
    tt.removeAttribute('role');
    tt.setAttribute('aria-label', 'TikTok di Che Finimondo Eventi (si apre in una nuova scheda)');
    tt.classList.remove('is-pending');
    const s = tt.querySelector('small'); if (s) s.remove();
  }

  /* Glow che segue il puntatore sui pulsanti */
  document.querySelectorAll('.soc').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  /* Parallax al mouse (solo desktop) */
  const root = document.documentElement;
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.querySelectorAll('[data-depth]').forEach(el => el.style.setProperty('--k', parseFloat(el.dataset.depth) / 10));
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const tick = () => {
      cx += (tx - cx) * .07; cy += (ty - cy) * .07;
      root.style.setProperty('--px', cx.toFixed(2));
      root.style.setProperty('--py', cy.toFixed(2));
      raf = (Math.abs(tx - cx) > .05 || Math.abs(ty - cy) > .05) ? requestAnimationFrame(tick) : 0;
    };
    addEventListener('pointermove', e => {
      tx = (e.clientX / innerWidth - .5) * 2 * 10;
      ty = (e.clientY / innerHeight - .5) * 2 * 10;
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
  }

  /* Particelle luminose */
  const cv = document.getElementById('sparks');
  const ctx = cv.getContext('2d');
  const cols = ['255,46,147', '255,176,32', '60,200,255', '255,255,255', '160,110,255'];
  let W, H, dpr, parts = [], running = true;

  const make = (init) => ({
    x: Math.random() * W,
    y: init ? Math.random() * H : H + 10,
    r: Math.random() * 1.8 + .5,
    v: Math.random() * .35 + .12,
    d: Math.random() * Math.PI * 2,
    s: Math.random() * .6 + .2,
    c: cols[(Math.random() * cols.length) | 0],
    a: Math.random() * .6 + .3
  });
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, Math.max(28, W * H / 16000)));
    parts = Array.from({ length: n }, () => make(true));
  };
  const frame = t => {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (const p of parts) {
      p.y -= p.v; p.d += .01;
      p.x += Math.sin(p.d) * p.s * .4;
      if (p.y < -10) Object.assign(p, make(false));
      const tw = .6 + .4 * Math.sin(t / 600 + p.d * 3);
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6);
      g.addColorStop(0, `rgba(${p.c},${p.a * tw})`);
      g.addColorStop(1, `rgba(${p.c},0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 6, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(frame);
  };
  resize();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) requestAnimationFrame(frame);
  });
  requestAnimationFrame(frame);
})();
