// All content and figures are present without JavaScript. Only the trace is enhanced.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const figures = document.querySelectorAll('.plot, .hero-signal');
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
