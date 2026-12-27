// @ts-nocheck
// Certificates: 29 engraved metal cards on a slowly turning drum. Filters pull the matches forward.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { studio, damp } from '../stage.js';
import { NOISE, M, Q, V, W, Y, builder, sheet, extend, wrapText } from '../kit.js';

export default function ({ S, still, board, data: { certificates } }) {
  const scene = new THREE.Scene(), { add, inst } = builder(scene), BG = new THREE.Color('#1b0410'); scene.background = BG; scene.fog = new THREE.FogExp2(BG, .034);
  scene.environment = studio(S.renderer, [[-11, 5, 7, 4, 16, '#ffffff', 3.4], [11, 3, 7, 3, 14, '#ffd3dc', 5], [0, 12, 3, 16, 3, '#ffffff', 4], [0, -9, 5, 12, 2, '#ff3d66', 3]], '#1c0610'); scene.environmentIntensity = .85;
  const key = new THREE.DirectionalLight('#fff0f2', 1.2); key.position.set(-5, 8, 12); scene.add(key); const heart = new THREE.PointLight('#ff2f5c', 60, 15, 1.5); scene.add(heart);

  /* ---------- engraving ---------- */
  const COL = 4, ROW = Math.ceil(certificates.length / COL), CW = 640, CH = 390;
  const map = sheet(COL * CW, ROW * CH, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); certificates.forEach((c, i) => { const X = i % COL * CW, Y0 = Math.floor(i / COL) * CH; x.strokeStyle = '#999'; x.lineWidth = 3; x.beginPath(); x.roundRect(X + 20, Y0 + 20, CW - 40, CH - 40, 14); x.stroke(); x.fillStyle = '#fff'; wrapText(x, c.title, X + 46, Y0 + 50, CW - 92, 180, 50, (z) => `750 ${z}px "Manrope Variable"`); x.fillStyle = '#ddd'; wrapText(x, c.organization, X + 46, Y0 + CH - 104, 400, 66, 27, (z) => `600 ${z}px "Manrope Variable"`); x.font = '27px Michroma'; x.textAlign = 'right'; x.textBaseline = 'alphabetic'; x.fillText(c.date.match(/\d{4}/)?.[0] ?? '', X + CW - 46, Y0 + CH - 48); }); });
  const slots = certificates.map((_, i) => ({ row: Math.floor(i / 10), a: (i % 10) / 10 * Math.PI * 2 + Math.floor(i / 10) * .21, on: 1, at: 0, y: 0 })), geo = new RoundedBoxGeometry(3.12, 1.9, .07, 4, .03), lit = new THREE.InstancedBufferAttribute(new Float32Array(slots.length).fill(1), 1); geo.setAttribute('aOn', lit);
  const cards = inst(geo, extend(new THREE.MeshPhysicalMaterial({ color: '#b3123c', metalness: 1, roughness: .42, clearcoat: .25, clearcoatRoughness: .4 }), { uMap: { value: map } }, {
    vHead: 'attribute float aOn;varying vec3 vP,vN;varying float vO;flat varying float vI;', vBody: 'vP=position;vN=normal;vO=aOn;vI=float(gl_InstanceID);', fHead: `varying vec3 vP,vN;varying float vO;flat varying float vI;uniform sampler2D uMap;${NOISE}`,
    fColor: `vec2 q=vec2(vP.x/3.12,vP.y/1.9)+.5;vec2 cell=vec2(mod(vI,${COL}.),${ROW}.-1.-floor(vI/${COL}.));float t=vN.z>.7?texture2D(uMap,(cell+q)/vec2(${COL}.,${ROW}.)).r:0.;diffuseColor.rgb*=.9+.1*h2(floor(vec2(vP.x*2.,vP.y*260.)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.93,.9),t)*mix(.2,1.,vO);`, fGlow: 'totalEmissiveRadiance+=vec3(1.,.8,.78)*t*.16*vO;' }), slots, () => M.identity(), false);

  /* ---------- the spindle ---------- */
  const steel = new THREE.MeshStandardMaterial({ color: '#4b2431', metalness: 1, roughness: .28 }), rod = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, .3, .7) }); add(new THREE.CylinderGeometry(.09, .09, 16, 16), rod); for (const y of [-3.35, 3.35]) { add(new THREE.TorusGeometry(4.7, .06, 10, 120).rotateX(Math.PI / 2), steel, 0, y, 0); add(new THREE.CylinderGeometry(.55, .55, .3, 48), steel, 0, y, 0); for (let i = 0; i < 10; i++) { const s = add(new THREE.BoxGeometry(4.6, .05, .08), steel, 0, y, 0); s.rotation.y = i / 10 * Math.PI * 2; s.geometry.translate(2.3, 0, 0); } }
  let spin = 0, push = 0;
  return { scene, raise: .06, aside: .23, look: { fov: 36, exposure: 1.1, bloom: [.24, .6, 1.2], vignette: .6 }, move: { orbit: .1, drift: .02, lift: 1.4, swing: 1.1, pull: .35 },
    shots: { drum: [[0, .6, 18.2], [0, -.95, 0], 1.7], ledger: [[0, 2.6, 17.5], [0, 0, 0], 1.5] },
    drag(dx) { push += dx * 5; }, info: () => ({ spin: +spin.toFixed(2) }),
    frame({ t, dt, step, age }) { const wide = still ? 1 : 1 - Math.pow(1 - Math.min(1, age / 1.9), 3); spin += step * .09 + push * Math.min(1, dt * 7); push *= 1 - Math.min(1, dt * 7); const turn = spin + scrollY / innerHeight * .9;
      const list = board.certs && board.certs.length < slots.length ? board.certs : null, rows = list ? Math.ceil(list.length / 5) : 0;
      slots.forEach((s, i) => { const n = list ? list.indexOf(i) : -1, show = !list || n >= 0; s.on = still ? +show : damp(s.on, show ? 1 : 0, 6, dt); lit.array[i] = s.on; 
        // a filter lines its matches up at the front, newest first; without one the drum turns
        let a = s.a + turn * (s.row === 1 ? -1 : 1), y = (1 - s.row) * 2.08; if (n >= 0) { const r = Math.floor(n / 5), count = Math.min(5, list.length - r * 5); a = (n % 5 - (count - 1) / 2) * .63 + Math.sin(t * .4) * .1; y = ((rows - 1) / 2 - r) * 2.08; }
        s.mix = still ? +(n >= 0) : damp(s.mix ?? 0, n >= 0 ? 1 : 0, 5, dt); const gap = Math.atan2(Math.sin(a - s.at), Math.cos(a - s.at)); s.at += gap * (still || age < .05 || (n < 0 && s.mix < .02) ? 1 : 1 - Math.exp(-5 * dt)); s.y = still || age < .05 ? y : damp(s.y, y, 5, dt); a = s.at; const R = (3.1 + 2.2 * s.on) * (.25 + .75 * wide); cards.setMatrixAt(i, M.compose(V.set(Math.sin(a) * R, s.y * wide + Math.sin(t * .7 + i) * .03, Math.cos(a) * R), Q.setFromAxisAngle(Y, a), W.setScalar(.72 + .28 * s.on))); }); cards.instanceMatrix.needsUpdate = lit.needsUpdate = true; heart.intensity = 50 + Math.sin(t * 1.4) * 10; }
  };
}
