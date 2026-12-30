import { THREE, speaker, studio } from './assets/speaker.js';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const slots = [...document.querySelectorAll('.scene-slot')];
let renderer, scene, camera, rig, group, parts, active, frame = 0, last = 0, until = 0, started = 0;
let pointer = { x: 0, y: 0 }, dirty = true, unavailable = false;
const positions = { yoke:-14.2,magnet:-9.6,plate:-6.7,basket:-4.6,spider:2.6,coil:4.4,cone:8.6,surround:13.6,cap:15.6 };
const assembled = { yoke:0,magnet:.65,plate:2.36,basket:2.95,spider:3.9,coil:1.05,cone:4.5,surround:8.04,cap:4.7 };
const clamp = n => Math.max(0, Math.min(1,n));
function init() {
  if (renderer || reduce.matches || unavailable) return;
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', {antialias:true, alpha:false, powerPreference:'low-power'});
    if (!context) { unavailable = true; return; }
    renderer = new THREE.WebGLRenderer({canvas, context});
    renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth <= 700 ? 1 : 1.25));
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
    renderer.domElement.setAttribute('aria-hidden','true');
    canvas.addEventListener('webglcontextlost', () => {
      unavailable = true;
      stop();
      canvas.classList.remove('ready');
    });
    scene=new THREE.Scene();scene.background=new THREE.Color('#050506');
    scene.environment=studio(renderer,[[0,14,3,22,3.2,'#fff4e6',8],[-14,3,9,3,14,'#ffffff',10],[15,2,-6,2.4,16,'#ff6a35',5],[9,9,12,3,12,'#e3edff',11],[4,-13,6,18,2,'#95a6cf',2],[2,5,18,5,1.2,'#ffffff',7]],'#050506');
    ({group,parts}=speaker({steel:'#d4d7dc',zinc:'#c7c8cb',ferrite:'#242429',basket:'#35373c',copper:'#e0733a',kapton:'#c4691d',spider:'#bc7c35',cone:'#191a1c',sheen:'#6b6a66',rubber:'#202124',dome:'#33373b',domeMetal:.65},innerWidth<700));
    rig=new THREE.Group();rig.add(group);scene.add(rig);
    const key=new THREE.SpotLight('#fff0de',4600,100,.65,.9,2);key.position.set(-8,24,22);scene.add(key,key.target);
    const rim=new THREE.SpotLight('#ff683b',4200,100,.7,.9,2);rim.position.set(20,16,-26);scene.add(rim,rim.target);
    const fill=new THREE.DirectionalLight('#e3ebff',1.3);fill.position.set(6,-2,20);scene.add(fill);
    camera=new THREE.PerspectiveCamera(24,1.6,1,200);
  } catch { renderer?.dispose(); renderer=null; unavailable=true; }
}

function pose(box,now) {
  const mobile = innerWidth <= 700;
  const idle = Math.sin((now-started)*.00028)*.012;
  if (active.dataset.scene === 'close') {
    // Swing the axis towards the listener as the motor and moving parts meet.
    const remaining = document.documentElement.scrollHeight - scrollY - innerHeight;
    const spread = clamp(Math.min((remaining-55)/(innerHeight*.46), (box.top-innerHeight*.12)/(innerHeight*.75)));
    const pulse = Math.sin(now*.012)*.115*(1-spread);
    for (const k in parts) parts[k].position.y = assembled[k] + (positions[k]-assembled[k])*spread;
    for (const k of ['cone','cap','coil']) parts[k].position.y += pulse;
    parts.surround.position.y += pulse*.4;
    rig.rotation.set(1.06-spread*.52+idle,0,-.45-spread*.64);
    group.rotation.set(0,.15,0);
    rig.position.set(-1.25,-2.35,0);
    rig.scale.setScalar((mobile?.91:1.03)-spread*.16);
    camera.position.set(0,0,55+spread*9);
  } else {
    const progress = clamp(-box.top/(box.height*.97));
    active.parentElement.style.setProperty('--shade',clamp(progress*4));
    for (const k in parts) parts[k].position.y = positions[k]*(1+progress*.48);
    rig.rotation.set((mobile?.73:.62)+pointer.y*.025+idle,0,(mobile?-.54:-1.17)+pointer.x*.025);
    group.rotation.set(0,.35,0);
    rig.position.set(mobile?1.8:1.9,mobile?-1.3:-2.2,0);
    rig.scale.setScalar(mobile?.62:.95);
    camera.position.set(0,-progress*5,(mobile?67:62)*(1-progress*progress));
  }
}

function draw(now) {
  frame=0;
  if (!active || document.hidden || reduce.matches || unavailable) return;
  if (!renderer) init();
  if (!renderer) return;
  if (now-last<32 && !dirty) { frame=requestAnimationFrame(draw); return; }
  last=now;
  const box=active.getBoundingClientRect();
  const canvas=renderer.domElement;
  if (canvas.parentElement!==active) { active.append(canvas); dirty=true; }
  if (dirty) {
    renderer.setSize(box.width,box.height,false);
    camera.aspect=box.width/box.height;
    camera.updateProjectionMatrix();
    dirty=false;
  }
  pose(box,now);
  renderer.render(scene,camera);
  canvas.classList.add('ready');
  if (now<until) frame=requestAnimationFrame(draw);
}

function stop() {
  cancelAnimationFrame(frame);
  frame=0;
  until=0;
}
function schedule(seconds=0) {
  if (!active || document.hidden || reduce.matches || unavailable) return;
  const now=performance.now();
  if (!frame) { started=now; frame=requestAnimationFrame(draw); }
  until=Math.min(started+12000,Math.max(until,now+seconds*1000));
}
const observer=new IntersectionObserver(entries=>{
  for (const entry of entries) {
    if (entry.isIntersecting) {
      active=entry.target;
      dirty=true;
      schedule(7);
    } else if (active===entry.target) {
      active=null;
      stop();
    }
  }
});
slots.forEach(s=>observer.observe(s));
addEventListener('scroll',()=>schedule(),{passive:true});
addEventListener('resize',()=>{dirty=true;schedule();});
addEventListener('pointermove',e=>{
  if (active?.dataset.scene!=='hero' || e.pointerType==='touch') return;
  pointer={x:e.clientX/innerWidth-.5,y:e.clientY/innerHeight-.5};
  schedule(.4);
},{passive:true});
document.addEventListener('visibilitychange',()=>document.hidden?stop():schedule(3));
reduce.addEventListener('change',()=>{
  if (reduce.matches) {
    stop();
    renderer?.domElement.classList.remove('ready');
    slots[0].parentElement.style.removeProperty('--shade');
  }
  else schedule(3);
});
