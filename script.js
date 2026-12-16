const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Kayan bant için içeriği çoğalt (kesintisiz döngü)
const track = document.querySelector('.ticker-track');
if (track && !reduced) track.innerHTML += track.innerHTML;

// Kaydırma ilerleme çubuğu, zaman çizelgesi dolumu ve aktif menü
const bar = document.querySelector('.progress');
const tl = document.querySelector('.timeline');
const navLinks = document.querySelectorAll('.nav nav a');
function onScroll() {
  const h = document.documentElement;
  bar.style.transform = 'scaleX(' + (h.scrollTop / (h.scrollHeight - h.clientHeight || 1)) + ')';
  const r = tl.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / r.height));
  tl.style.setProperty('--tl', (p * 100) + '%');
  navLinks.forEach((a) => {
    const s = document.querySelector(a.getAttribute('href')).getBoundingClientRect();
    a.classList.toggle('current', s.top < innerHeight * 0.4 && s.bottom > innerHeight * 0.4);
  });
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Sayaçlar
function countUp(el) {
  const end = +el.dataset.count, suf = el.dataset.suffix || '';
  if (reduced) return;
  const t0 = performance.now(), dur = 1200;
  (function step(t) {
    const k = Math.min(1, (t - t0) / dur);
    el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + suf;
    if (k < 1) requestAnimationFrame(step);
  })(t0);
}

// Kaydırınca belirme
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('visible');
    e.target.querySelectorAll('[data-count]').forEach(countUp);
    io.unobserve(e.target);
  });
}, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Kart ve yetkinlik etiketleri için ayrı tetikleme
const itemIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    if (e.target.classList.contains('chips')) {
      e.target.querySelectorAll('span').forEach((s, i) => { s.style.animationDelay = (i * 40) + 'ms'; });
    }
    itemIO.unobserve(e.target);
  });
}, { threshold: 0.2 });
document.querySelectorAll('.card, .chips').forEach((el) => itemIO.observe(el));

// Proje filtresi
const buttons = document.querySelectorAll('.filters button');
buttons.forEach((btn) => btn.addEventListener('click', () => {
  buttons.forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  const f = btn.dataset.filter;
  document.querySelectorAll('.card').forEach((card) => {
    const show = f === 'all' || card.dataset.cat.split(' ').includes(f);
    card.classList.toggle('hidden', !show);
    card.classList.remove('pop');
    if (show && !reduced) { void card.offsetWidth; card.classList.add('pop'); }
  });
}));

// Akış şeması: adımlar sırayla yanar
const flowIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    flowIO.unobserve(e.target);
    e.target.querySelectorAll('li').forEach((li, i) =>
      setTimeout(() => li.classList.add('on'), reduced ? 0 : 200 + i * 380));
  });
}, { threshold: 0.4 });
document.querySelectorAll('.flow').forEach((f) => flowIO.observe(f));

// Masaüstünde kartlara hafif 3B eğim
if (!reduced && matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
}

// Yazı makinesi efekti (PDF'teki çalışma alanları)
const words = ['Gömülü sistemler', 'Donanım tasarımı', 'Otonom sistemler', 'Bilgisayarlı görü'];
const typedEl = document.getElementById('typed');
if (!reduced) {
  let w = 0, c = words[0].length, del = true;
  (function tick() {
    const word = words[w];
    c += del ? -1 : 1;
    typedEl.textContent = word.slice(0, c);
    let wait = del ? 40 : 75;
    if (!del && c === word.length) { del = true; wait = 1600; }
    else if (del && c === 0) { del = false; w = (w + 1) % words.length; wait = 300; }
    setTimeout(tick, wait);
  })();
}

// Girişte devre ağı animasyonu (canvas)
const cv = document.getElementById('net');
const ctx = cv.getContext('2d');
let nodes = [], W, H, running = true;
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = cv.clientWidth; H = cv.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const n = Math.round(Math.min(60, (W * H) / 14000));
  nodes = Array.from({ length: n }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
    red: Math.random() < 0.2
  }));
}
function draw() {
  ctx.clearRect(0, 0, W, H);
  const max = 110;
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    for (let j = i + 1; j < nodes.length; j++) {
      const b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
      if (d < max) {
        ctx.strokeStyle = `rgba(20,33,61,${0.16 * (1 - d / max)})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); // devre yolu gibi dik açılı
      }
    }
  }
  nodes.forEach((p) => {
    ctx.fillStyle = p.red ? 'rgba(208,17,43,.75)' : 'rgba(20,33,61,.35)';
    ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    if (!reduced) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    }
  });
  if (running && !reduced) requestAnimationFrame(draw);
}
resize(); draw();
addEventListener('resize', resize);
new IntersectionObserver(([e]) => {
  const was = running; running = e.isIntersecting;
  if (running && !was && !reduced) requestAnimationFrame(draw);
}).observe(cv);

// Proje fotoğrafları: images/<data-img>.jpg varsa eklenir, yoksa hiçbir şey gösterilmez
document.querySelectorAll('.card[data-img]').forEach((card) => {
  const img = new Image();
  img.loading = 'lazy';
  img.alt = card.querySelector('h3').textContent + ' proje fotoğrafı';
  img.onload = () => card.insertBefore(img, card.firstChild);
  img.src = 'images/' + card.dataset.img + '.jpg';
});
