// Bölümlerin kaydırınca belirmesi
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
  });
}, { threshold: 0.08 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Proje filtresi
const buttons = document.querySelectorAll('.filters button');
buttons.forEach((btn) => btn.addEventListener('click', () => {
  buttons.forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  const f = btn.dataset.filter;
  document.querySelectorAll('.card').forEach((card) => {
    card.classList.toggle('hidden', f !== 'all' && !card.dataset.cat.split(' ').includes(f));
  });
}));

// Akış şeması animasyonu: adımlar sırayla vurgulanır
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const flowIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    flowIO.unobserve(e.target);
    const steps = e.target.querySelectorAll('li');
    steps.forEach((li, i) => setTimeout(() => li.classList.add('on'), reduced ? 0 : 250 + i * 350));
  });
}, { threshold: 0.4 });
document.querySelectorAll('.flow').forEach((f) => flowIO.observe(f));

// Proje fotoğrafları: images/<data-img>.jpg varsa eklenir, yoksa hiçbir şey gösterilmez
document.querySelectorAll('.card[data-img]').forEach((card) => {
  const img = new Image();
  img.loading = 'lazy';
  img.alt = card.querySelector('h3').textContent + ' proje fotoğrafı';
  img.onload = () => card.insertBefore(img, card.firstChild);
  img.src = 'images/' + card.dataset.img + '.jpg';
});
