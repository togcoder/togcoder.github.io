// The complete trace is static HTML. Scrolling only controls its ink, never content.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const paths = [...document.querySelectorAll('[data-trace]')];
let visible = new Set();
let pending = false;
let active = false;

function draw() {
  pending = false;
  const height = innerHeight;
  let front = false;
  for (const path of paths) {
    const bounds = path.ownerSVGElement.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (height * .88 - bounds.top) / Math.max(1, bounds.height * .82)));
    // A single drawing front: later short segments cannot start ahead of the figure.
    if (visible.has(path)) {
      const ink = front ? 0 : progress;
      path.style.strokeDashoffset = 1 - ink;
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
      path.setAttribute('pathLength', '1');
      path.style.strokeDasharray = 1;
      path.style.strokeDashoffset = 1;
      path.style.opacity = 0;
      // Normalised dashes need scaling strokes; preserve a 3px visual weight.
      path.style.vectorEffect = 'none';
      const matrix = path.getScreenCTM();
      path.style.strokeWidth = 3 / Math.sqrt(Math.abs(matrix.a * matrix.d - matrix.b * matrix.c));
    } else {
      path.removeAttribute('pathLength');
      path.style.removeProperty('stroke-dasharray');
      path.style.removeProperty('stroke-dashoffset');
      path.style.removeProperty('opacity');
      path.style.removeProperty('vector-effect');
      path.style.removeProperty('stroke-width');
    }
  }
  if (active) document.querySelectorAll('svg:has([data-trace])').forEach(svg => observer.observe(svg));
}
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', motion, { passive: true });
reducedMotion.addEventListener('change', motion);
motion();
