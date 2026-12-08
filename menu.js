const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});


function installPointerTrail() {
  const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  if (!enabled.matches) return;

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;
  canvas.className = 'pointer-trail';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);

  const points = [];
  const duration = 260;
  let bounds;
  let frame = 0;
  function resize() {
    clear();
    bounds = canvas.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(bounds.width * scale);
    canvas.height = Math.round(bounds.height * scale);
    context.setTransform(canvas.width / bounds.width, 0, 0, canvas.height / bounds.height, 0, 0);
  }
  function draw(now) {
    context.clearRect(0, 0, bounds.width, bounds.height);
    while (points.length && now - points[0].time >= duration) points.shift();
    for (let index = 1; index < points.length; index++) {
      const start = points[index - 1];
      const end = points[index];
      const strength = 1 - Math.max(0, now - end.time) / duration;
      context.strokeStyle = 'rgba(211,170,121,' + strength * .64 + ')';
      context.lineWidth = 1 + strength;
      context.lineCap = 'round';
      context.beginPath();
      context.moveTo(start.x, start.y);
      context.lineTo(end.x, end.y);
      context.stroke();
    }
    frame = points.length ? requestAnimationFrame(draw) : 0;
  }
  function clear() {
    points.length = 0;
    cancelAnimationFrame(frame);
    frame = 0;
    if (bounds) context.clearRect(0, 0, bounds.width, bounds.height);
  }
  resize();
  addEventListener('resize', resize);
  addEventListener('blur', clear);
  enabled.addEventListener('change', clear);
  document.addEventListener('pointerleave', clear);
  document.addEventListener('pointermove', event => {
    if (!enabled.matches || event.pointerType !== 'mouse' || document.querySelector('dialog[open]')) return;
    const point = { x: event.clientX - bounds.left, y: event.clientY - bounds.top, time: performance.now() };
    const previous = points.at(-1);
    if (previous && (Math.hypot(point.x - previous.x, point.y - previous.y) > 100 || point.time - previous.time > 85)) points.length = 0;
    points.push(point);
    if (points.length > 32) points.shift();
    if (!frame) frame = requestAnimationFrame(draw);
  }, { passive: true });
}
installPointerTrail();
