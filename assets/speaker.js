// A loudspeaker taken apart, built from turned profiles. Axis = Y, millimetres / 10.
import * as THREE from './three.module.min.js';
let detail = 88;
let seed = 421;
const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const V = (x, y) => new THREE.Vector2(x, y);
const lathe = (pts, seg = detail) => new THREE.LatheGeometry(pts, Math.min(seg, detail));
// closed ring profile with small chamfers
const ring = (ri, ro, h, c = .06) => lathe([V(ri, c), V(ri + c, 0), V(ro - c, 0), V(ro, c), V(ro, h - c), V(ro - c, h), V(ri + c, h), V(ri, h - c), V(ri, c)]);
// a thin turned shell of given thickness from a profile function r -> y
function shell(f, r0, r1, t, n = 100) { n = Math.min(n, detail * 1.4 | 0); const p = []; for (let i = 0; i <= n; i++) { const r = r0 + (r1 - r0) * i / n; p.push(V(r, f(r))); } for (let i = n; i >= 0; i--) { const r = r0 + (r1 - r0) * i / n; p.push(V(r, f(r) - t)); } p.push(p[0].clone()); return lathe(p); }
function grain(size, fn) { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); fn(x, size); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t; }
export function speaker(m, mobile = false) {
  detail = mobile ? 48 : 88; seed = 421;
  const parts = {}, g = new THREE.Group(), add = (name, ...meshes) => { const q = new THREE.Group(); meshes.forEach(x => { x.castShadow = x.receiveShadow = true; q.add(x); }); parts[name] = q; g.add(q); return q; }, M = (geo, mat) => new THREE.Mesh(geo, mat);
  const brushed = grain(256, (x, s) => { for (let i = 0; i < 4500; i++) { x.fillStyle = `rgba(${random() < .5 ? '255,255,255' : '0,0,0'},${random() * .12})`; x.fillRect(0, random() * s, s, random() * 1.4); } });
  const paper = grain(256, (x, s) => { x.fillStyle = '#808080'; x.fillRect(0, 0, s, s); for (let i = 0; i < 9000; i++) { const v = 90 + random() * 80 | 0; x.strokeStyle = `rgba(${v},${v},${v},.35)`; x.beginPath(); const a = random() * s, b = random() * s, t = random() * 6.3; x.moveTo(a, b); x.lineTo(a + Math.cos(t) * 9, b + Math.sin(t) * 9); x.stroke(); } }); paper.repeat.set(10, 3);
  const weave = grain(256, (x, s) => { const n = 16, d = s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? '#a8a8a8' : '#585858'; x.fillRect(i * d, j * d, d - 1, d - 1); } }); weave.repeat.set(26, 5);
  const S = o => new THREE.MeshStandardMaterial(o), P = o => new THREE.MeshPhysicalMaterial(o), two = { side: THREE.DoubleSide };
  const steel = P({ color: m.steel, metalness: 1, roughness: .24, bumpMap: brushed, bumpScale: .25, anisotropy: .7 }), zinc = P({ color: m.zinc, metalness: 1, roughness: .32, bumpMap: brushed, bumpScale: .2 });
  const ferrite = P({ color: m.ferrite, metalness: .15, roughness: .55, clearcoat: .25, clearcoatRoughness: .5 }), cast = P({ color: m.basket, metalness: .85, roughness: .42, clearcoat: .35, clearcoatRoughness: .35 });
  const copper = P({ color: m.copper, metalness: 1, roughness: .2, clearcoat: .6, clearcoatRoughness: .15 }), kapton = P({ color: m.kapton, metalness: .1, roughness: .22, transmission: 0, clearcoat: 1, ...two });
  const cloth = S({ color: m.spider, roughness: .92, bumpMap: weave, bumpScale: 1.6, ...two }), cone = P({ color: m.cone, roughness: .78, bumpMap: paper, bumpScale: 1.1, sheen: .5, sheenRoughness: .5, sheenColor: new THREE.Color(m.sheen), ...two }), rubber = P({ color: m.rubber, roughness: .38, clearcoat: .3, clearcoatRoughness: .4, ...two }), dome = P({ color: m.dome, metalness: m.domeMetal, roughness: .28, clearcoat: 1, clearcoatRoughness: .08, ...two });
  // motor
  add('yoke', M(ring(.45, 4.1, .62, .12), steel), M((() => { const q = ring(.45, 1.28, 3.0, .09); q.translate(0, .5, 0); return q; })(), steel));
  add('magnet', M(ring(1.9, 4.55, 1.7, .16), ferrite));
  add('plate', M(ring(1.46, 4.15, .55, .08), zinc), ...[0, 1, 2, 3].map(i => { const q = M(new THREE.CylinderGeometry(.24, .24, .12, 6), steel); q.position.set(3.4 * Math.cos(i * Math.PI / 2 + .4), .6, 3.4 * Math.sin(i * Math.PI / 2 + .4)); return q; }));
  // basket: base ring, landing for the spider, eight ribs, flange with holes
  const fl = new THREE.Shape(); fl.absarc(0, 0, 8.7, 0, Math.PI * 2); const hole = new THREE.Path(); hole.absarc(0, 0, 7.55, 0, Math.PI * 2, true); fl.holes.push(hole); for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4, h = new THREE.Path(); h.absarc(8.18 * Math.cos(a), 8.18 * Math.sin(a), .2, 0, Math.PI * 2, true); fl.holes.push(h); }
  const flg = new THREE.ExtrudeGeometry(fl, { depth: .22, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 2, curveSegments: mobile ? 24 : 44 }); flg.rotateX(-Math.PI / 2); flg.translate(0, 4.5, 0);
  const rib = new THREE.Shape(); rib.moveTo(3.9, 0); rib.lineTo(4.7, 0); rib.bezierCurveTo(5.2, 1.4, 6.1, 3.3, 7.75, 4.5); rib.lineTo(7.4, 4.72); rib.bezierCurveTo(5.9, 3.9, 4.9, 2.0, 4.2, .42); rib.lineTo(3.9, .42);
  const ribs = [...Array(8)].map((_, i) => { const q = new THREE.ExtrudeGeometry(rib, { depth: 1.0, bevelEnabled: true, bevelSize: .09, bevelThickness: .12, bevelSegments: 2, curveSegments: mobile ? 12 : 20 }); q.translate(0, 0, -.5); q.rotateY(i * Math.PI / 4); return M(q, cast); });
  const wall = shell(r => 3.55 + (r - 6.7) * 1.05, 6.7, 7.65, .12); add('basket', M(flg, cast), M(ring(2.0, 4.75, .42, .1), cast), M((() => { const q = ring(4.35, 4.85, .5, .08); q.translate(0, .9, 0); return q; })(), cast), M(wall, cast), ...ribs);
  add('spider', M(shell(r => .17 * Math.sin((r - 1.5) * 9.2) * Math.min(1, (4.5 - r) * 3) * Math.min(1, (r - 1.42) * 5), 1.42, 4.55, .05, 260), cloth));
  const wind = []; const turns = 26; for (let i = 0; i <= turns * 10; i++) wind.push(V(1.40 + .034 * Math.abs(Math.sin(i / 10 * Math.PI)), .1 + 1.5 * i / (turns * 10)));
  add('coil', M(lathe([V(1.33, 0), V(1.37, 0), V(1.37, 3.5), V(1.33, 3.5), V(1.33, 0)]), kapton), M(lathe(wind, 220), copper));
  add('cone', M(shell(r => 3.5 * Math.pow((r - 1.4) / 5.4, .82) + (r > 4 ? .025 * Math.sin((r - 4) * 16) : 0), 1.4, 6.8, .07, 220), cone));
  add('surround', M(shell(r => { const u = (r - 7.3) / .55; return Math.abs(u) < 1 ? .55 * Math.sqrt(1 - u * u) : 0; }, 6.55, 8.1, .06, 240), rubber));
  add('cap', M(shell(r => .95 * (Math.sqrt(Math.max(0, 1 - (r / 2.6) ** 2))), 0.0001, 2.1, .05), dome));
  return { group: g, parts };
}
// studio of light panels, used for reflections
export function studio(renderer, panels, base) { const s = new THREE.Scene(); s.background = new THREE.Color(base); for (const [x, y, z, w, h, c, k] of panels) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); q.position.set(x, y, z); q.lookAt(0, 0, 0); s.add(q); } const p = new THREE.PMREMGenerator(renderer), target = p.fromScene(s, .015); p.dispose(); s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); return target.texture; }
export { THREE };
