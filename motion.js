// Content is finished in HTML. Only the physical spacing changes with scrolling.
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const stages=[...document.querySelectorAll('[data-assemble]')];
const visible=new Set();let queued=false;
function update(){queued=false;for(const el of visible){const r=el.getBoundingClientRect();const p=reduceMotion.matches?1:Math.max(0,Math.min(1,(innerHeight*.8-r.top)/(innerHeight*.65)));el.style.setProperty('--apart',el.classList.contains('spectrum-art')?.7:el.classList.contains('slide-explosion')?Math.max(.3,1-p):1-p);}}
function queue(){if(!queued){queued=true;requestAnimationFrame(update);}}
const observer=new IntersectionObserver(entries=>{for(const e of entries)e.isIntersecting?visible.add(e.target):visible.delete(e.target);queue();},{rootMargin:'100px'});stages.forEach(el=>observer.observe(el));
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});reduceMotion.addEventListener('change',queue);
