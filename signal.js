// The complete trace is static HTML. Scrolling only controls its ink, never content.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const paths = [...document.querySelectorAll('[data-trace]')];
const lengths = new WeakMap();
let visible = new Set();
let pending = false;
let active = false;

function draw() {
  pending = false;
  const height = innerHeight;
  let front = false;
  for (const path of paths) {
    if (!lengths.has(path)) continue;
    const bounds = path.ownerSVGElement.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (height * .88 - bounds.top) / Math.max(1, bounds.height * .82)));
    // A single drawing front: later short segments cannot start ahead of the figure.
    if (visible.has(path)) {
      const ink = front ? 0 : progress;
      path.style.strokeDashoffset = lengths.get(path) * (1 - ink);
      // Sampling cuts the sharp corners of the noisy trace, so a finished path drops its dashes.
      path.style.strokeDasharray = ink < 1 ? lengths.get(path) : 'none';
      path.style.opacity = ink ? 1 : 0;
    }
    if (progress < 1) front = true;
  }
}
function schedule() {
  if (active && !pending) { pending = true; requestAnimationFrame(draw); }
}
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const group = entry.target.querySelectorAll('[data-trace]');
    for (const path of group) {
      if (entry.isIntersecting) visible.add(path);
      else {
        visible.delete(path);
        path.style.strokeDashoffset = entry.boundingClientRect.bottom < 0 ? 0 : 1;
        path.style.opacity = entry.boundingClientRect.bottom < 0 ? 1 : 0;
      }
    }
  }
  schedule();
}, { rootMargin: '40px 0px' });
function motion() {
  active = !reducedMotion.matches;
  observer.disconnect();
  visible.clear();
  for (const path of paths) {
    if (active) {
      // Non-scaling strokes also use screen-space dash lengths. Sample only on
      // resize, so even stretched connector SVGs retain an exact 3px weight.
      if (!path.checkVisibility()) { lengths.delete(path); continue; }
      const matrix = path.getScreenCTM();
      const total = path.getTotalLength();
      let length = 0;
      let previous = path.getPointAtLength(0).matrixTransform(matrix);
      for (let i = 1; i <= 600; i++) {
        const point = path.getPointAtLength(total * i / 600).matrixTransform(matrix);
        length += Math.hypot(point.x - previous.x, point.y - previous.y);
        previous = point;
      }
      const scaleX = Math.hypot(matrix.a, matrix.b);
      const scaleY = Math.hypot(matrix.c, matrix.d);
      if (Math.abs(scaleX - scaleY) < .00001) length = total * scaleX;
      else length += .25; // Cover subpixel sampling error at connector joins.
      lengths.set(path, length);
      path.style.strokeDasharray = length;
      path.style.strokeDashoffset = length;
      path.style.opacity = 0;
    } else {
      path.style.removeProperty('stroke-dasharray');
      path.style.removeProperty('stroke-dashoffset');
      path.style.removeProperty('opacity');
    }
  }
  if (active) document.querySelectorAll('svg:has([data-trace])').forEach(svg => observer.observe(svg));
}
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', motion, { passive: true });
reducedMotion.addEventListener('change', motion);
motion();
