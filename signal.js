// Keep the real figures and all content usable without JavaScript.
const main = document.querySelector('main');
const figures = [...document.querySelectorAll('.hero-signal, .plot')];
const namespace = 'http://www.w3.org/2000/svg';
const continuity = document.createElementNS(namespace, 'svg');
continuity.classList.add('continuity');
continuity.setAttribute('aria-hidden', 'true');
main.prepend(continuity);

// Join the figures through the page gutter. Recalculate on layout changes, never on scroll.
function connect() {
  const origin = main.getBoundingClientRect();
  const firstProject = document.querySelector('.project');
  const marker = getComputedStyle(firstProject, '::before');
  const rail = firstProject.getBoundingClientRect().left - origin.left + parseFloat(marker.left) + parseFloat(marker.width) / 2;
  const point = (path, end) => {
    const p = path.getPointAtLength(end ? path.getTotalLength() : 0).matrixTransform(path.getScreenCTM());
    return { x: p.x - origin.left, y: p.y - origin.top };
  };
  continuity.setAttribute('viewBox', `0 0 ${origin.width} ${origin.height}`);
  continuity.replaceChildren();
  figures.forEach((figure, index) => {
    const svg = figure.querySelector('svg');
    const end = point(figure.querySelector('.signal-path'), true);
    let next;
    if (index + 1 < figures.length) next = point(figures[index + 1].querySelector('.signal-path'), false);
    else {
      const calm = document.querySelector('.calm').getBoundingClientRect();
      next = { x: calm.left - origin.left, y: calm.top - origin.top + calm.height / 2 };
    }
    const bottom = index === 0 ? document.querySelector('.demo-strip').getBoundingClientRect().bottom - origin.top + 10 : svg.getBoundingClientRect().bottom - origin.top + 6;
    const path = document.createElementNS(namespace, 'path');
    const outer = end.x + 12;
    let route = `M${end.x} ${end.y} Q${outer} ${end.y} ${outer} ${end.y + 12} V${bottom - 8} Q${outer} ${bottom} ${outer - 8} ${bottom} H${rail + 8} Q${rail} ${bottom} ${rail} ${bottom + 8}`;
    if (index + 1 < figures.length && next.x > firstProject.getBoundingClientRect().left - origin.left + 100) {
      const top = figures[index + 1].closest('.project').getBoundingClientRect().top - origin.top + 22;
      route += ` V${top - 8} Q${rail} ${top} ${rail + 8} ${top} H${next.x - 8} Q${next.x} ${top} ${next.x} ${top + 8} V${next.y}`;
    } else route += ` V${next.y - 8} Q${rail} ${next.y} ${rail + 8} ${next.y} H${next.x}`;
    path.setAttribute('d', route);
    path.setAttribute('stroke', getComputedStyle(figure).color);
    continuity.append(path);
  });
  document.documentElement.classList.add('connected');
}
document.fonts.ready.then(connect);
new ResizeObserver(connect).observe(main);

// Only line drawing moves; it pauses when its figure leaves the viewport.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  for (const figure of figures) {
    const path = figure.querySelector('.signal-path');
    const drawn = path.cloneNode();
    drawn.setAttribute('pathLength', '1');
    drawn.classList.add('drawing');
    drawn.setAttribute('aria-hidden', 'true');
    path.style.opacity = '.22';
    path.after(drawn);
  }
  document.documentElement.classList.add('motion');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('on-screen', entry.isIntersecting);
  }, { threshold: .15 });
  figures.forEach(figure => observer.observe(figure));
}
