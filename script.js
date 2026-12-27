const nav = document.querySelector('nav');
const columna = document.querySelector('.dots');
const puntos = [...columna.children];
const pos = puntos.map(() => ({ x: 0, y: 0 }));
const radio = 200;  // distancia desde la que sienten el mouse
const maximo = 14;  // cuánto se mueven como máximo, en píxeles
let mouse = null;

addEventListener('pointermove', e => mouse = { x: e.clientX, y: e.clientY });
document.documentElement.addEventListener('pointerleave', () => mouse = null);

function mover() {
  const abierto = nav.matches(':hover, :focus-within');
  const borde = columna.getBoundingClientRect();
  puntos.forEach((punto, i) => {
    let x = 0, y = 0;
    if (mouse && !abierto) {
      const dx = mouse.x - (borde.right - 2.5);
      const dy = mouse.y - (borde.top + punto.offsetTop - columna.offsetTop + 2.5);
      const distancia = Math.hypot(dx, dy) || 1;
      const tiron = Math.min(distancia, maximo * Math.max(0, 1 - distancia / radio));
      x = dx / distancia * tiron;
      y = dy / distancia * tiron;
    }
    pos[i].x += (x - pos[i].x) * 0.1;
    pos[i].y += (y - pos[i].y) * 0.1;
    punto.style.transform = `translate(${pos[i].x}px, ${pos[i].y}px)`;
  });
  requestAnimationFrame(mover);
}
mover();
