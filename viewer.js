// Visor: abre cada obra en grande, con flechas y teclado
(() => {
  const links = [...document.querySelectorAll('main a[href^="img/"]')];
  const box = document.createElement('dialog');
  if (!box.showModal) return;
  box.setAttribute('aria-label', 'Image viewer');
  box.innerHTML = '<img alt=""><button class="p" aria-label="Previous">‹</button><button class="n" aria-label="Next">›</button><button class="x" aria-label="Close">×</button>';
  const style = document.createElement('style');
  style.textContent = `dialog{border:0;margin:0;padding:0;width:100%;height:100%;max-width:none;max-height:none;background:#fff}
dialog[open]{display:flex;align-items:center;justify-content:center}
dialog img{max-width:calc(100% - 96px);max-height:92%;object-fit:contain}
dialog button{position:absolute;border:0;background:none;color:#141414;font:40px/1 serif;padding:10px 14px;cursor:pointer}
.p{left:0}.n{right:0}.x{top:0;right:0}`;
  document.head.append(style);
  document.body.append(box);
  const img = box.querySelector('img');
  let i = 0;
  const show = k => {
    i = (k + links.length) % links.length;
    img.src = links[i].getAttribute('href');
    img.alt = links[i].querySelector('img').alt;
  };
  links.forEach((a, k) => a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); show(k); box.showModal();
  }));
  box.addEventListener('click', e => {
    if (e.target.matches('.p')) show(i - 1);
    else if (e.target.matches('.n')) show(i + 1);
    else if (e.target !== img) box.close();
  });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
})();
