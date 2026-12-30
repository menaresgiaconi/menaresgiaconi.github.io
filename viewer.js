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
  // Línea de fotogramas (solo GIF): al pasar encima se abre con todos
  style.textContent += `
dialog .claves{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);z-index:2;width:min(640px,calc(100% - 24px))}
dialog .claves[hidden]{display:none}
dialog .claves button{position:static;border:0;padding:0;margin:0;background:none;text-shadow:none;font:11px/1 "Times New Roman",Tinos,serif;color:#666}
dialog .linea{display:flex;align-items:center;gap:8px;height:28px;padding:0 10px;background:#fff;border:1px solid #ccc;border-radius:14px;box-shadow:0 2px 10px #0000001f}
dialog .claves .play{font-size:13px;color:#141414}
dialog .pista{flex:1;display:flex;align-self:stretch;align-items:center}
dialog .claves .pista button{flex:1 1 0;min-width:0;height:100%;background:linear-gradient(#bbb,#bbb) center/calc(100% - 1px) 4px no-repeat}
dialog .claves .pista button:hover{background:linear-gradient(#666,#666) center/100% 12px no-repeat}
dialog .claves .pista button[aria-pressed="true"]{background:linear-gradient(#141414,#141414) center/max(100%,3px) 16px no-repeat}
dialog .panel{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);padding-bottom:6px;visibility:hidden;opacity:0;transition:opacity .15s,visibility .15s}
dialog .claves.abierta .panel{visibility:visible;opacity:1}
dialog .rejilla{display:flex;flex-wrap:wrap;align-content:flex-start;gap:2px;padding:6px;overflow-y:auto;overscroll-behavior:contain;background:#fff;border:1px solid #ccc;border-radius:6px;box-shadow:0 4px 16px #0000002e}
dialog .claves .rejilla button{display:flex;flex-direction:column;align-items:center;gap:1px;width:var(--w);border-bottom:2px solid transparent;cursor:pointer}
dialog .claves .rejilla button[aria-pressed="true"]{border-bottom-color:#141414;color:#141414}
dialog .rejilla canvas{display:block;width:100%;aspect-ratio:var(--r);background:#f4f4f4}
dialog.con-texto .claves{bottom:92px}
dialog.con-claves{padding-bottom:44px}
dialog.con-claves img{max-height:calc(100% - 16px)}
dialog.con-texto.con-claves{padding-bottom:128px}
@media(prefers-reduced-motion:reduce){dialog .panel{transition:none}}`;
  const el = (tag, cls) => { const e = document.createElement(tag); e.className = cls; return e; };
  const bar = el('div', 'claves'), panel = el('div', 'panel'), grid = el('div', 'rejilla');
  const line = el('div', 'linea'), play = el('button', 'play'), track = el('div', 'pista');
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Frames');
  bar.hidden = true;
  play.type = 'button';
  play.textContent = '▶';
  play.setAttribute('aria-label', 'Play animation');
  panel.append(grid);
  line.append(play, track);
  bar.append(panel, line);
  box.append(bar);
  // La obra se achica mientras está abierto, para ver el fotograma elegido
  const open = on => {
    bar.classList.toggle('abierta', on);
    box.style.paddingBottom = on && total ? box.getBoundingClientRect().bottom - panel.getBoundingClientRect().top + 8 + 'px' : '';
  };
  bar.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') open(true); });
  bar.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') open(false); });
  // En pantallas táctiles se abre al tocar la línea y se cierra al tocar fuera
  line.addEventListener('pointerup', e => { if (e.pointerType === 'touch') open(true); });
  box.addEventListener('pointerdown', e => { if (!bar.contains(e.target)) open(false); });
  bar.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) open(true); });
  bar.addEventListener('focusout', e => { if (!bar.contains(e.relatedTarget)) open(false); });
  const cache = new Map();
  let turn = 0, pick = 0, still = '', total = 0, ratio = 4 / 3;
  const free = () => { if (still) URL.revokeObjectURL(still); still = ''; };
  const draw = async (decoder, k, width) => {
    const { image } = await decoder.decode({ frameIndex: k });
    const c = document.createElement('canvas');
    c.width = width || image.displayWidth;
    c.height = Math.round(c.width * image.displayHeight / image.displayWidth);
    c.getContext('2d').drawImage(image, 0, 0, c.width, c.height);
    image.close();
    return c;
  };
  // Tamaño de las miniaturas: el más grande con el que caben todas sin deslizar
  const fit = () => {
    if (!total) return;
    const width = Math.min(box.clientWidth - 24, 1100);
    const height = Math.max(120, box.clientHeight * 0.55);
    let w = 112, cols;
    for (; w > 34; w -= 2) {
      cols = Math.min(total, Math.floor((width - 12) / (w + 2)));
      if (Math.ceil(total / cols) * (w / ratio + 17) <= height - 14) break;
    }
    cols = Math.min(total, Math.floor((width - 12) / (w + 2)));
    grid.style.setProperty('--w', w + 'px');
    grid.style.setProperty('--r', ratio);
    grid.style.width = cols * (w + 2) + 12 + 'px';
    grid.style.maxHeight = height + 'px';
  };
  addEventListener('resize', fit);
  const load = async src => {
    const buffer = await (await fetch(src)).arrayBuffer();
    const decoder = new ImageDecoder({ data: buffer, type: 'image/gif' });
    await decoder.completed;
    await decoder.tracks.ready;
    return { decoder, total: decoder.tracks.selectedTrack.frameCount };
  };
  const clear = () => {
    turn++; pick++; free(); open(false);
    total = 0;
    bar.hidden = true;
    grid.replaceChildren();
    track.replaceChildren();
    box.classList.remove('con-claves');
  };
  // k = -1 es la animación en marcha
  const mark = k => {
    for (const list of [grid, track])
      [...list.children].forEach((b, j) => b.setAttribute('aria-pressed', j === k));
    play.setAttribute('aria-pressed', k < 0);
  };
  let current = '', info = null;
  play.addEventListener('click', () => { pick++; free(); reset(); mark(-1); img.src = current; });
  const go = async (j, k) => {
    const wanted = ++pick;
    mark(j);
    const c = await draw(info.decoder, k);
    c.toBlob(blob => {
      if (wanted !== pick) return;
      free();
      still = URL.createObjectURL(blob);
      img.src = still;
    });
  };
  const keyframes = async src => {
    clear();
    const mine = turn;
    current = src;
    if (!('ImageDecoder' in window) || !/\.gif$/i.test(src)) return;
    if (!cache.has(src)) cache.set(src, load(src));
    try {
      const found = await cache.get(src);
      if (mine !== turn) return;
      info = found;
      // Solo los fotogramas donde el dibujo cambia (las repeticiones se saltan)
      if (!info.keys) {
        const keys = [];
        let prev;
        for (let k = 0; k < info.total; k++) {
          const thumb = await draw(info.decoder, k, 120);
          if (mine !== turn) return;
          const data = thumb.getContext('2d').getImageData(0, 0, thumb.width, thumb.height).data;
          let changed = 0;
          if (prev) for (let j = 0; j < data.length; j += 4)
            if (Math.abs(data[j] - prev[j]) + Math.abs(data[j + 1] - prev[j + 1]) + Math.abs(data[j + 2] - prev[j + 2]) > 30) changed++;
          if (!prev || changed > 3) { keys.push({ k, thumb }); prev = data; }
        }
        info.keys = keys;
      }
      total = info.keys.length;
      ratio = info.keys[0].thumb.width / info.keys[0].thumb.height;
      info.keys.forEach(({ k, thumb }, j) => {
        const [b, tick] = [el('button', ''), el('button', '')];
        b.type = tick.type = 'button';
        tick.tabIndex = -1;
        tick.title = `${k + 1}`;
        b.setAttribute('aria-label', `Frame ${k + 1}`);
        tick.setAttribute('aria-label', `Frame ${k + 1}`);
        b.append(thumb, `${k + 1}`);
        b.addEventListener('click', () => go(j, k));
        tick.addEventListener('click', () => go(j, k));
        grid.append(b);
        track.append(tick);
      });
      mark(-1);
      fit();
      bar.hidden = false;
      box.classList.add('con-claves');
      console.info('Frames:', total, '/', info.total);
    } catch (err) { cache.delete(src); console.warn('Frames:', err); }
  };
  box.addEventListener('close', clear);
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
    keyframes(links[i].getAttribute('href'));
  };
  links.forEach((a, k) => a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); show(k); box.showModal();
  }));
  box.addEventListener('click', e => {
    if (e.target.matches('.p')) show(i - 1);
    else if (e.target.matches('.n')) show(i + 1);
    else if (e.target !== img && !cap.contains(e.target) && !bar.contains(e.target)) box.close();
  });
  // La página de atrás no se desliza mientras el visor está abierto
  style.textContent += `
html:has(dialog[open]){overflow:hidden;overscroll-behavior:none}
dialog .claves{overscroll-behavior:contain}`;
  box.addEventListener('touchmove', e => {
    // Se permiten el pellizco (dos dedos) y deslizar la barra cuando no cabe entera
    const onBar = grid.contains(e.target) && grid.scrollHeight > grid.clientHeight;
    if (e.touches.length === 1 && !onBar && e.cancelable) e.preventDefault();
  }, { passive: false });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
})();
