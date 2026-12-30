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
  // Barra de fotogramas clave (solo GIF)
  // Para elegirlos a mano, anota los números de fotograma (desde 1), por ejemplo:
  // 'img/corre.gif': [1, 4, 7, 10]
  const CLAVES = {};
  const MAXIMO = 8;
  style.textContent += `
dialog .claves{position:absolute;bottom:10px;left:50%;transform:translateX(-50%);z-index:2;display:flex;max-width:calc(100% - 24px);overflow-x:auto;background:#fff;border:1px solid #ccc;border-radius:4px;box-shadow:0 2px 10px #0000001f}
dialog .claves[hidden]{display:none}
dialog .claves button{position:static;flex:0 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:52px;padding:4px;border-left:1px solid #ddd;border-bottom:3px solid transparent;text-shadow:none;font:12px/1 "Times New Roman",Tinos,serif;color:#666}
dialog .claves button:first-child{border-left:0;font-size:18px}
dialog .claves button[aria-pressed="true"]{border-bottom-color:#141414;color:#141414}
dialog .claves canvas{display:block;height:44px;width:auto}
dialog.con-texto .claves{bottom:92px}
dialog.con-claves{padding-bottom:76px}
dialog.con-claves img{max-height:calc(100% - 16px)}
dialog.con-texto.con-claves{padding-bottom:160px}`;
  const bar = document.createElement('div');
  bar.className = 'claves';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Key frames');
  bar.hidden = true;
  box.append(bar);
  const cache = new Map();
  let turn = 0, pick = 0, still = '';
  const free = () => { if (still) URL.revokeObjectURL(still); still = ''; };
  const draw = async (decoder, k, width) => {
    const { image } = await decoder.decode({ frameIndex: k });
    const c = document.createElement('canvas');
    c.width = width || image.displayWidth;
    c.height = Math.round(c.width * image.displayHeight / image.displayWidth);
    c.getContext('2d', { willReadFrequently: true }).drawImage(image, 0, 0, c.width, c.height);
    image.close();
    return c;
  };
  // Elige las poses más distintas entre sí
  const choose = async (decoder, total) => {
    const drawings = [];
    let prev;
    const diff = (a, b) => a.reduce((sum, v, j) => sum + Math.abs(v - b[j]), 0) / a.length;
    for (let k = 0; k < total; k++) {
      const c = await draw(decoder, k, 80);
      const data = c.getContext('2d').getImageData(0, 0, c.width, c.height).data.filter((_, j) => j % 4 === 1);
      const mean = data.reduce((sum, v) => sum + v, 0) / data.length;
      const blank = diff(data, new Uint8Array(data.length).fill(mean)) < 1;
      if (!blank && (!prev || diff(data, prev) > 0.5)) drawings.push({ k, data });
      prev = data;
    }
    const chosen = drawings.slice(0, 1);
    while (chosen.length < Math.min(MAXIMO, drawings.length)) {
      let best, far = -1;
      for (const d of drawings) {
        // Premia también que estén separadas en el tiempo
        const near = Math.min(...chosen.map(o => diff(d.data, o.data) * Math.abs(d.k - o.k)));
        if (near > far) { far = near; best = d; }
      }
      if (far <= 0) break;
      chosen.push(best);
    }
    return chosen.map(d => d.k).sort((a, b) => a - b);
  };
  const load = async src => {
    const buffer = await (await fetch(src)).arrayBuffer();
    const decoder = new ImageDecoder({ data: buffer, type: 'image/gif' });
    await decoder.completed;
    await decoder.tracks.ready;
    const total = decoder.tracks.selectedTrack.frameCount;
    const manual = (CLAVES[src] || []).map(n => n - 1).filter(k => k >= 0 && k < total);
    const frames = manual.length ? manual : await choose(decoder, total);
    const thumbs = [];
    for (const k of frames) thumbs.push(await draw(decoder, k, 120));
    return { decoder, frames, thumbs };
  };
  const clear = () => {
    turn++; pick++; free();
    bar.hidden = true;
    bar.replaceChildren();
    box.classList.remove('con-claves');
  };
  const keyframes = async src => {
    clear();
    const mine = turn;
    if (!('ImageDecoder' in window) || !/\.gif$/i.test(src)) return;
    if (!cache.has(src)) cache.set(src, load(src));
    let info;
    try { info = await cache.get(src); }
    catch (err) { cache.delete(src); console.warn('Key frames:', err); return; }
    if (mine !== turn) return;
    const add = (label, content, action) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.setAttribute('aria-pressed', 'false');
      b.append(...content);
      const mark = () => [...bar.children].forEach(o => o.setAttribute('aria-pressed', o === b));
      b.addEventListener('click', () => { mark(); action(); });
      bar.append(b);
    };
    add('Play animation', ['▶'], () => { pick++; free(); reset(); img.src = src; });
    bar.firstChild.setAttribute('aria-pressed', 'true');
    info.frames.forEach((k, j) => add(`Frame ${k + 1}`, [info.thumbs[j], String(k + 1)], async () => {
      const wanted = ++pick;
      const c = await draw(info.decoder, k);
      c.toBlob(blob => {
        if (wanted !== pick) return;
        free();
        still = URL.createObjectURL(blob);
        img.src = still;
      });
    }));
    bar.hidden = false;
    box.classList.add('con-claves');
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
    const onBar = bar.contains(e.target) && bar.scrollWidth > bar.clientWidth;
    if (e.touches.length === 1 && !onBar && e.cancelable) e.preventDefault();
  }, { passive: false });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
})();
