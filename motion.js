// Leave the complete, static compositions in place when motion is disabled.
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const stages = document.querySelectorAll('[data-assemble]');
const label = document.querySelector('.file-state strong');
const visible = new Set();
const clamp = n => Math.max(0, Math.min(1, n));
let queued = false;

function update() {
  queued = false;
  for (const el of visible) {
    const {top} = el.getBoundingClientRect();
    const isFile = el.classList.contains('file-art');
    const progress = isFile ? clamp((innerHeight * .74 - top) / (innerHeight * .95)) :
      clamp((innerHeight * .9 - top) / (innerHeight * .85));
    let apart = 1 - progress;
    if (el.classList.contains('spectrum-art')) apart = .6 + apart*.4;
    if (el.classList.contains('slide-explosion')) apart = .32 + apart*.34;
    if (isFile) {
      // Open the joint, hold at the checkpoint, then finish the interrupted segment.
      const reconnect = clamp((progress - .55) / .38);
      const lost = clamp(progress / .28) - reconnect;
      el.style.setProperty('--lost', lost);
      el.style.setProperty('--flow', 1 - lost * .82);
      const state = progress < .2 ? 'Downloading in parallel.' :
        progress < .38 ? 'Connection lost.' : progress < .55 ? 'Waiting for the network.' :
        progress < .93 ? 'Resuming from the saved byte.' : 'Download complete.';
      if (label.textContent !== state) label.textContent = state;
    }
    el.style.setProperty('--apart', apart);
  }
}

function queue() {
  if (!queued && visible.size && !reduceMotion.matches) {
    queued = true;
    requestAnimationFrame(update);
  }
}

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visible.add(entry.target);
    else visible.delete(entry.target);
  }
  queue();
});
stages.forEach(el => observer.observe(el));
addEventListener('scroll', queue, {passive:true});
addEventListener('resize', queue);
reduceMotion.addEventListener('change', () => {
  for (const el of stages) el.removeAttribute('style');
  label.textContent = 'Resume from the saved byte.';
  queue();
});
