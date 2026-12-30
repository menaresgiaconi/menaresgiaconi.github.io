// Las obras aparecen suavemente al bajar y al cambiar de imagen en el visor
(() => {
  const loading = (box, img) => {
    if (img.complete) return box.classList.remove('cargando');
    box.classList.add('cargando');
    const done = () => box.classList.remove('cargando');
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
  };
  document.querySelectorAll('main a[href^="img/"]').forEach(a => loading(a, a.querySelector('img')));
  document.querySelectorAll('.gallery .stack').forEach(s => loading(s, s.querySelector('.cover')));
  const dialog = document.querySelector('dialog');
  if (dialog) {
    const img = dialog.querySelector('img');
    new MutationObserver(() => loading(dialog, img)).observe(img, { attributeFilter: ['src'] });
  }

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const big = document.querySelector('dialog img');
  if (big) big.addEventListener('load', () => big.animate([{ opacity: 0 }, { opacity: 1 }], 300));

  if (!('IntersectionObserver' in window)) return;
  const show = el => {
    el.classList.add('in');
    // Al terminar se quitan las clases para no interferir con otros efectos
    setTimeout(() => el.classList.remove('rv', 'in'), 800);
  };
  const watcher = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    watcher.unobserve(target);
    show(target);
  }));
  document.querySelectorAll('main a[href^="img/"], .about, .gallery, .tools, h2, .bio:not(.about .bio)').forEach(el => {
    el.classList.add('rv');
    watcher.observe(el);
  });
})();
// Bloquea el arrastre de imágenes (Firefox no respeta la regla CSS)
addEventListener('dragstart', e => {
  if (e.target.closest && e.target.closest('img, a')?.matches('img, a[href^="img/"], .gallery a')) e.preventDefault();
});
