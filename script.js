const columna = document.querySelector('.dots');
const items = [...columna.children];
const botones = items.map((el, i) => el.matches('.boton') ? i : -1).filter(i => i >= 0);
const [ill, ani] = botones;
const paso = 12; // alto de cada punto cerrado (5px + márgenes)
// tamaños [ancho, alto] de los puntos vecinos según la distancia al botón
const vecinos = [null, [70, 30], [38, 20], [18, 12], [9, 8]];
const estado = items.map(() => ({ w: 5, h: 5, x: 0, y: 0 }));
let mouse = null;
let abierto = false;

const seguir = e => mouse = { x: e.clientX, y: e.clientY };
addEventListener('pointermove', seguir);
addEventListener('pointerdown', seguir);
document.documentElement.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') mouse = null; });

const mezcla = (a, b, t) => a + (b - a) * t;

function mover() {
  const caja = columna.getBoundingClientRect();
  const derecha = columna.parentElement.getBoundingClientRect().right;
  const chico = innerWidth < 760;
  const arriba = innerHeight / 2 - items.length * paso / 2;
  const centro = i => arriba + i * paso + paso / 2;
  const foco = items.indexOf(document.activeElement);

  // se abre al acercarse y se cierra al alejarse
  const ancho = abierto ? (chico ? 180 : 260) : 50;
  abierto = foco >= 0 || !!mouse && mouse.x > derecha - ancho && mouse.x < derecha + 30 &&
    mouse.y > caja.top - 30 && mouse.y < caja.bottom + 30;
  columna.classList.toggle('abierto', abierto);

  // t = 0: Illustrations grande. t = 1: Animations grande.
  let t = 0;
  if (foco >= 0) t = foco === ani ? 1 : 0;
  else if (mouse) t = Math.min(1, Math.max(0, (mouse.y - centro(ill)) / (centro(ani) - centro(ill))));
  t = t * t * (3 - 2 * t);
  const peso = { [ill]: 1 - t, [ani]: t };

  items.forEach((el, i) => {
    let w = 5, h = 5, x = 0, y = 0;
    if (abierto) {
      if (i in peso) {
        w = mezcla(chico ? 90 : 120, chico ? 160 : 230, peso[i]);
        h = mezcla(30, chico ? 48 : 60, peso[i]);
      } else {
        botones.forEach(b => {
          const v = vecinos[Math.abs(i - b)];
          if (!v) return;
          const k = 0.35 + 0.65 * peso[b];
          w = Math.max(w, v[0] * k);
          h = Math.max(h, v[1] * k);
        });
      }
    } else if (mouse) { // cerrado: el mouse los atrae un poquito
      const dx = mouse.x - (derecha - 2.5);
      const dy = mouse.y - centro(i);
      const d = Math.hypot(dx, dy) || 1;
      const tiron = Math.min(d, 14 * Math.max(0, 1 - d / 200));
      x = dx / d * tiron;
      y = dy / d * tiron;
    }
    const s = estado[i];
    s.w += (w - s.w) * 0.18;
    s.h += (h - s.h) * 0.18;
    s.x += (x - s.x) * 0.1;
    s.y += (y - s.y) * 0.1;
    el.style.width = s.w + 'px';
    el.style.height = s.h + 'px';
    el.style.transform = `translate(${s.x}px, ${s.y}px)`;
    if (i in peso) el.style.fontSize = Math.max(0, (s.h - 8) * 0.38 + 3) * (s.w > 60 ? 1 : 0) + 'px';
  });
  requestAnimationFrame(mover);
}
mover();
