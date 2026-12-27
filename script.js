const puntos = [...document.querySelectorAll('.dots span')];
const columna = document.querySelector('.dots');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pos = puntos.map(() => ({ x: 0, y: 0 }));
const radio = 280; // distancia desde la que sienten el mouse
let mouse = null;

addEventListener('pointermove', e => mouse = { x: e.clientX, y: e.clientY });
document.documentElement.addEventListener('pointerleave', () => mouse = null);
addEventListener('pointerup', e => { if (e.pointerType === 'touch') mouse = null; });
addEventListener('pointercancel', () => mouse = null);

function mover(t) {
  const caja = columna.getBoundingClientRect();
  puntos.forEach((punto, i) => {
    let x = Math.sin(t / 600 - i * 0.4) * 8; // nado
    let y = Math.cos(t / 900 - i * 0.3) * 2;
    if (mouse) {
      const dx = mouse.x - (caja.left + punto.offsetLeft - columna.offsetLeft + 2.5);
      const dy = mouse.y - (caja.top + punto.offsetTop - columna.offsetTop + 2.5);
      const fuerza = Math.max(0, 1 - Math.hypot(dx, dy) / radio) ** 1.5;
      x += dx * fuerza;
      y += dy * fuerza;
    }
    pos[i].x += (x - pos[i].x) * 0.07; // suavidad
    pos[i].y += (y - pos[i].y) * 0.07;
    punto.style.transform = `translate(${pos[i].x}px, ${pos[i].y}px)`;
  });
  requestAnimationFrame(mover);
}
if (!quieto) requestAnimationFrame(mover);
