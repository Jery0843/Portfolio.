// @ts-nocheck
// Contact: a cipher cylinder. Its rings turn to spell what the visitor types, scramble while sending, then lock.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { studio, clamp, damp } from '../stage.js';
import { NOISE, M, Q, V, W, seeded, builder, sheet, extend } from '../kit.js';

const RINGS = 27, SIDES = 16, R = 2.2, PITCH = .94, MID = 13, X = new THREE.Vector3(1, 0, 0);
const SET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@.-_'!?,:+&/()#*", BLANK = 63, STAR = SET.indexOf('*');
const mod = (a, n) => ((a % n) + n) % n;

export default function ({ S, still, board }) {
  const scene = new THREE.Scene(), { add } = builder(scene), rnd = seeded(29), BG = new THREE.Color('#07050d'); scene.background = BG;
  scene.environment = studio(S.renderer, [[0, 9, 5, 26, 2.6, '#f4f1ff', 7], [0, -9, 4, 26, 1.2, '#8f7ad8', 3.2], [-14, 2, 6, 2, 9, '#ffffff', 5], [14, 1, 5, 2, 9, '#a58bff', 6], [0, 3, 14, 20, .7, '#ffffff', 3]], '#08070c');
  const key = new THREE.DirectionalLight('#e6e0ff', .22); key.position.set(-9, 5, 5); scene.add(key);
  const U = { uT: { value: 0 }, uFill: { value: 0 }, uMap: { value: null } };

  /* ---------- letters ---------- */
  U.uMap.value = sheet(1024, 1024, (x) => { x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '84px Michroma'; [...SET].forEach((c, i) => x.fillText(c, i % 8 * 128 + 64, Math.floor(i / 8) * 128 + 68, 104)); });
  const any = () => Math.floor(rnd(36)), glyph = new THREE.InstancedBufferAttribute(new Float32Array(RINGS * SIDES).map(any), 1), lit = new THREE.InstancedBufferAttribute(new Float32Array(RINGS * SIDES), 1);
  const plate = new RoundedBoxGeometry(.88, .815, .5, S.tier ? 2 : 1, .045); plate.setAttribute('aG', glyph); plate.setAttribute('aL', lit);
  const plates = new THREE.InstancedMesh(plate, extend(new THREE.MeshStandardMaterial({ color: '#77747f', metalness: 1, roughness: .34 }), U, {
    vHead: 'attribute float aG,aL;varying vec3 vP,vN,vW;varying float vL;flat varying float vG,vI;', vBody: 'vP=position;vN=normal;vG=aG;vL=aL;vI=float(gl_InstanceID);vW=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;',
    fHead: `varying vec3 vP,vN,vW;varying float vL;flat varying float vG,vI;uniform sampler2D uMap;${NOISE}`,
    fColor: `vec2 q=clamp(vec2(vP.x/.88,vP.y/.815)*1.04+.5,0.,1.);float g=floor(vG+.5),ink=vN.z>.8?texture2D(uMap,(vec2(mod(g,8.),7.-floor(g/8.))+q)/8.).r:0.;ink=smoothstep(.35,.65,ink);float row=smoothstep(.47,.36,abs(vW.y))*step(0.,vW.z)*vL;
      diffuseColor.rgb*=.8+.2*h2(vec2(floor(vP.y*190.),vI));diffuseColor.rgb*=mix(1.,.16,row);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012),ink*(1.-row));`,
    fGlow: 'totalEmissiveRadiance+=ink*row*vec3(1.9,1.75,2.5);' }), RINGS * SIDES); plates.frustumCulled = false; scene.add(plates);

  /* ---------- the light inside, the reading window and the haze behind ---------- */
  add(new THREE.CylinderGeometry(R * .84, R * .84, RINGS * PITCH * 1.6, 48).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(.34, .24, 1.05) }));
  const barM = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying float x;void main(){x=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float x;uniform float uFill,uT;void main(){float on=smoothstep(.1,0.,abs(x)/7.-uFill);gl_FragColor=vec4(mix(vec3(.16,.12,.34),vec3(1.7,1.4,3.),on),1.);}' });
  const bars = [-.5, .5].map((y) => add(new THREE.BoxGeometry(RINGS * PITCH * 1.6, .022, .05), barM, 0, y, R + .3));
  const haze = new THREE.Mesh(new THREE.PlaneGeometry(70, 40), new THREE.ShaderMaterial({ uniforms: U, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float uFill;void main(){float a=exp(-v.y*v.y*70.)*exp(-v.x*v.x*7.);gl_FragColor=vec4(vec3(.0021,.0015,.004)+vec3(.085,.06,.24)*a*(.55+uFill*.7),1.);}' })); haze.position.z = -9; scene.add(haze);

  /* ---------- ring motion ---------- */
  // Facet f faces the visitor when rot = f, so a new letter is always written on the hidden side first.
  const rings = Array.from({ length: RINGS }, (_, i) => ({ i, rot: i * 3, goal: i * 3, char: -1, on: 0, out: 0, kick: -1, next: rnd(1, 7) })), at = (r, k) => r.i * SIDES + mod(Math.round(k), SIDES);
  const show = (r, c, extra = 0) => { if (r.char === c) return; r.char = c; r.goal = Math.max(Math.round(r.rot), 0) + SIDES / 2 + extra; if (c >= 0) { glyph.array[at(r, r.goal)] = c; glyph.needsUpdate = true; } };
  const ray = new THREE.Raycaster(), face = new THREE.Plane(new THREE.Vector3(0, 0, 1), -R), hit = new THREE.Vector3(); let busy = false, fill = 0;
  return { scene, raise: .23, rise: .165, look: { fov: 30, exposure: 1.05, bloom: [.3, .6, 1.05], vignette: .45 }, move: { orbit: .2, drift: .035, lift: 1.3, swing: .7, pull: -.35 },
    shots: { cipher: [[0, 1.5, 17.2], [0, 0, 0], 1.78] },
    info: () => ({ reads: rings.filter((r) => r.char >= 0).map((r) => SET[glyph.array[at(r, r.rot)]] ?? ' ').join('') }),
    tap(p) { ray.setFromCamera(p, S.camera); if (ray.ray.intersectPlane(face, hit)) rings.forEach((r) => { r.kick = Math.abs((r.i - MID) * PITCH - hit.x) * .07; }); },
    frame({ t, dt, step, age, tall }) { U.uT.value = t; const N = tall ? 7 : 12, first = MID - (tall ? 3 : 6), typed = board.text.trim() ? board.text.toUpperCase() : '', wide = still ? 1 : 1 - Math.pow(1 - clamp(age / 2.2), 4);
      // long text fills the window, then starts a fresh one
      let word = typed ? typed.slice(Math.floor((typed.length - 1) / N) * N) : '0XJERRY', from = typed ? first : MID - 3; if (board.sent) { word = tall ? 'SENT' : 'MESSAGE SENT'; from = MID - Math.floor(word.length / 2); }
      const ended = busy && !board.sending; busy = board.sending; const done = board.filled.filter(Boolean).length / 4; fill = still ? done : damp(fill, done, 3, dt); U.uFill.value = fill; const over = S.touched && ray.setFromCamera(S.ptr, S.camera) === undefined && ray.ray.intersectPlane(face, hit) && Math.abs(hit.y) < R + .4;
      rings.forEach((r) => { const k = r.i - from, inside = k >= 0 && k < word.length, c = inside ? word[k] === ' ' ? BLANK : SET.includes(word[k]) ? SET.indexOf(word[k]) : STAR : -1;
        if (busy) { r.char = -2; r.goal += dt * (15 + r.i % 5 * 2); } else { if (r.char === -2) { r.char = -1; r.goal = Math.ceil(r.goal); } show(r, c, ended ? Math.max(0, k) * 2 : 0); if (c < 0 && (r.next -= step) < 0) { r.next = 2 + rnd(6); r.goal += rnd() > .5 ? 1 : 2; } }
        if (r.kick >= 0 && (r.kick -= dt) < 0) r.goal += SIDES;
        r.rot = still ? r.goal : damp(r.rot, r.goal, ended ? 4 : 6.5, dt); const near = over ? Math.exp(-sq((r.i - MID) * PITCH - hit.x) * .9) : 0; r.out = damp(r.out, near * .17, 8, dt); r.on = still ? +(c >= 0) : damp(r.on, c >= 0 ? 1 : busy ? .5 : 0, 6, dt);
        const x = (r.i - MID) * PITCH * (1 + (1 - wide) * .9), turn = r.rot + (1 - wide) * (10 + r.i);
        for (let f = 0; f < SIDES; f++) { const a = (f - turn) * Math.PI * 2 / SIDES, d = R - .25 + r.out; plates.setMatrixAt(r.i * SIDES + f, M.compose(V.set(x, Math.sin(-a) * d, Math.cos(a) * d), Q.setFromAxisAngle(X, a), W.set(1, 1, 1))); lit.array[r.i * SIDES + f] = r.on; } });
      plates.instanceMatrix.needsUpdate = lit.needsUpdate = true; bars.forEach((b) => { b.scale.x = wide; }); }
  };
}
const sq = (x) => x * x;
