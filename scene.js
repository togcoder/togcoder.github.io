import { THREE, speaker, studio } from './assets/speaker.js';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const capture = new URLSearchParams(location.search).get('capture');
const slots = [...document.querySelectorAll('.scene-slot')];
let renderer, scene, camera, rig, group, parts, active, frame = 0, last = 0, until = 0, started = 0;
let pointer = { x: 0, y: 0 }, dirty = true;
const positions = { yoke:-14.2,magnet:-9.6,plate:-6.7,basket:-4.6,spider:2.6,coil:4.4,cone:8.6,surround:13.6,cap:15.6 };
const assembled = { yoke:0,magnet:.65,plate:2.36,basket:2.95,spider:3.9,coil:1.05,cone:4.5,surround:8.04,cap:4.7 };
const clamp = n => Math.max(0, Math.min(1,n));
function init() {
  if (renderer || (reduce.matches && !capture)) return;
  try {
    renderer = new THREE.WebGLRenderer({ antialias:true, alpha:false, powerPreference:'low-power',preserveDrawingBuffer:!!capture });
    renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1 : 1.25));
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
    renderer.domElement.setAttribute('aria-hidden','true');
    renderer.domElement.addEventListener('webglcontextlost', () => { cancelAnimationFrame(frame);frame=0;renderer.domElement.classList.remove('ready'); });
    scene=new THREE.Scene();scene.background=new THREE.Color('#050506');
    scene.environment=studio(renderer,[[0,14,3,22,3.2,'#fff4e6',8],[-14,3,9,3,14,'#ffffff',10],[15,2,-6,2.4,16,'#ff6a35',5],[9,9,12,3,12,'#e3edff',11],[4,-13,6,18,2,'#95a6cf',2],[2,5,18,5,1.2,'#ffffff',7]],'#050506');
    ({group,parts}=speaker({steel:'#d4d7dc',zinc:'#c7c8cb',ferrite:'#242429',basket:'#35373c',copper:'#e0733a',kapton:'#c4691d',spider:'#bc7c35',cone:'#191a1c',sheen:'#6b6a66',rubber:'#202124',dome:'#33373b',domeMetal:.65},innerWidth<700));
    rig=new THREE.Group();rig.add(group);scene.add(rig);
    const key=new THREE.SpotLight('#fff0de',4600,100,.65,.9,2);key.position.set(-8,24,22);scene.add(key,key.target);
    const rim=new THREE.SpotLight('#ff683b',4200,100,.7,.9,2);rim.position.set(20,16,-26);scene.add(rim,rim.target);
    const fill=new THREE.DirectionalLight('#e3ebff',1.3);fill.position.set(6,-2,20);scene.add(fill);
    camera=new THREE.PerspectiveCamera(24,1.6,1,200);
    window.__scene={renderer,parts,positions,assembled};
  } catch { renderer?.dispose();renderer=null; }
}
function draw(now) {
  frame=0;if (!active || document.hidden || (reduce.matches&&!capture)) return;
  if (!renderer) init();if(!renderer)return;
  if (now-last<32 && !dirty) { frame=requestAnimationFrame(draw);return; }last=now;
  const box=active.getBoundingClientRect(), mobile=innerWidth<700, closing=active.dataset.scene==='close';
  if(renderer.domElement.parentElement!==active){active.append(renderer.domElement);dirty=true;}
  if(dirty){renderer.setSize(box.width,box.height,false);camera.aspect=box.width/box.height;camera.updateProjectionMatrix();dirty=false;}
  const progress=capture?0:clamp(-box.top/(box.height*.9));
  const idle=capture?0:Math.sin((now-started)*.00028)*.012;
  for(const k in positions)parts[k].position.y=closing?assembled[k]:positions[k]*(1+progress*.48);
  if(closing){rig.rotation.set(1.09+idle,0,-.32);group.rotation.set(0,.15,0);rig.position.set(mobile?0:4,mobile?-1:-3,0);rig.scale.setScalar(mobile?.94:1.12);camera.position.set(0,0,mobile?59:62);if(!capture)for(const k of ['cone','surround','cap','coil'])parts[k].position.y+=Math.sin(now*.008)*.045;}
  else {rig.rotation.set((mobile?.73:.62)+pointer.y*.025+idle,0,(mobile?-.54:-1.17)+pointer.x*.025);group.rotation.set(0,.35,0);rig.position.set(mobile?1.8:1.9,mobile?-1.3:-2.2,0);rig.scale.setScalar(mobile?.62:.95);camera.position.set(0,0,(mobile?67:62)-progress*21);}
  renderer.render(scene,camera);renderer.domElement.classList.add('ready');
  if(!capture && now<until && now-started<12000)frame=requestAnimationFrame(draw);
}
function schedule(seconds=0){if(!active||document.hidden||(reduce.matches&&!capture))return;const now=performance.now();if(!frame){started=now;until=now+seconds*1000;frame=requestAnimationFrame(draw);}else until=Math.min(started+12000,Math.max(until,now+seconds*1000));}
const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){active=entry.target;dirty=true;schedule(7);}else if(active===entry.target){active=null;cancelAnimationFrame(frame);frame=0;}}},{threshold:.04});slots.forEach(s=>observer.observe(s));
addEventListener('scroll',()=>schedule(),{passive:true});addEventListener('resize',()=>{dirty=true;schedule();},{passive:true});
addEventListener('pointermove',e=>{pointer={x:e.clientX/innerWidth-.5,y:e.clientY/innerHeight-.5};schedule(.4);},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else schedule();});
reduce.addEventListener('change',()=>{if(reduce.matches){cancelAnimationFrame(frame);frame=0;renderer?.domElement.classList.remove('ready');}else schedule(3);});
