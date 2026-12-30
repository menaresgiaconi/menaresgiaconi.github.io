// Las obras aparecen suavemente al bajar y al cambiar de imagen en el visor
(() => {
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
    const img = target.matches('a') && target.querySelector('img');
    if (!img || img.complete) return show(target);
    img.addEventListener('load', () => show(target), { once: true });
    img.addEventListener('error', () => show(target), { once: true });
  }));
  document.querySelectorAll('main a[href^="img/"], .about, .gallery, .tools, h2, .bio:not(.about .bio)').forEach(el => {
    el.classList.add('rv');
    watcher.observe(el);
  });
})();
