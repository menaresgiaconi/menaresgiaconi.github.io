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
.p,.n,.x{z-index:1;text-shadow:0 0 6px #fff,0 0 3px #fff}
dialog{overflow:hidden}
dialog img{touch-action:pinch-zoom}
dialog img.zoomed{cursor:grab;touch-action:none}
.p{left:0}.n{right:0}.x{top:0;right:0}`;
  style.textContent += `
dialog[open]{flex-direction:column}
dialog figcaption{position:relative;z-index:1;max-width:calc(100% - 96px);margin-top:10px;text-align:center;font:20px/1.4 "Times New Roman",Tinos,serif;color:#141414}
dialog figcaption small{display:block;font-size:15px;color:#888}
dialog figcaption small span{color:#bbb}
dialog figcaption:empty{display:none}
dialog.con-texto img{max-height:calc(100% - 110px)}`;
  // Página difuminada y un poco gris detrás, con barra blanca para el texto
  style.textContent += `
dialog{background:rgba(165,165,165,.55);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
dialog img{box-shadow:0 20px 32px -10px #0008}
dialog.con-texto{padding-bottom:84px}
dialog.con-texto img{max-height:calc(100% - 36px)}
dialog figcaption{position:absolute;left:0;right:0;bottom:0;max-width:none;height:84px;margin:0;padding:14px 48px 0;background:#fff;box-shadow:0 -2px 10px #0000001a}
dialog figcaption small{color:#888}`;
  // Mantiene la posición mientras se cierra (cuando ya no tiene [open])
  style.textContent += `
dialog{position:fixed;inset:0;flex-direction:column;align-items:center;justify-content:center}`;
  style.textContent += `
dialog::backdrop{background:transparent}`;
  document.head.append(style);
  // Títulos y fechas guardados con editor.html
  const data = document.createElement('script');
  data.src = 'obras.js?t=' + Date.now();
  document.head.append(data);
  const cap = document.createElement('figcaption');
  box.append(cap);
  document.body.append(box);
  const img = box.querySelector('img');
  let i = 0;
  // Zoom con la rueda (hacia el cursor) y arrastre para mover
  let z = 1, x = 0, y = 0, drag = null;
  const apply = () => {
    img.style.transform = z > 1 ? `translate(${x}px,${y}px) scale(${z})` : '';
    img.classList.toggle('zoomed', z > 1);
  };
  const reset = () => { z = 1; x = y = 0; drag = null; apply(); };
  box.addEventListener('wheel', e => {
    e.preventDefault();
    const next = Math.min(6, Math.max(1, z * Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0015))));
    const r = img.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    x += dx * (1 - next / z);
    y += dy * (1 - next / z);
    z = next;
    if (z === 1) x = y = 0;
    apply();
  }, { passive: false });
  img.addEventListener('pointerdown', e => {
    if (z === 1 || e.button) return;
    e.preventDefault();
    drag = { x: e.clientX - x, y: e.clientY - y };
    img.setPointerCapture(e.pointerId);
  });
  img.addEventListener('pointermove', e => {
    if (!drag) return;
    x = e.clientX - drag.x; y = e.clientY - drag.y;
    apply();
  });
  img.addEventListener('lostpointercapture', () => { drag = null; });
  img.addEventListener('dblclick', reset);
  const show = k => {
    i = (k + links.length) % links.length;
    reset();
    img.src = links[i].getAttribute('href');
    const work = (window.OBRAS || {})[links[i].getAttribute('href')] || {};
    img.alt = work.titulo || links[i].querySelector('img').alt;
    cap.textContent = work.titulo ? `“${work.titulo}”` : '';
    if (work.fecha) {
      const date = document.createElement('small');
      // Si la fecha ya trae el año (03-2026), no se repite
      const year = document.createElement('span');
      year.textContent = ' | 2026';
      date.append(work.fecha.replace(/[-\/ ]*2026$/, ''), year);
      cap.append(date);
    }
    box.classList.toggle('con-texto', !!(work.titulo || work.fecha));
  };
  links.forEach((a, k) => a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); show(k); box.showModal();
  }));
  box.addEventListener('click', e => {
    if (e.target.matches('.p')) show(i - 1);
    else if (e.target.matches('.n')) show(i + 1);
    else if (e.target !== img && !cap.contains(e.target)) box.close();
  });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
})();
