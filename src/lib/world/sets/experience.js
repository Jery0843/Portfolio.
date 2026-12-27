// @ts-nocheck
// Experience: a flight through a twisting fibre-optic tunnel, through one copper gate per job.
import * as THREE from 'three';
import { studio, damp } from '../stage.js';
import { NOISE, M, Q, V, W, Z, seeded, builder, extend } from '../kit.js';

export default function ({ S, still }) {
  const scene = new THREE.Scene(), { add, inst } = builder(scene), rnd = seeded(23), BG = new THREE.Color('#0f0502'); scene.background = BG; scene.fog = new THREE.FogExp2(BG, .017);
  scene.environment = studio(S.renderer, [[0, 10, 6, 10, 2, '#ffd9b0', 6], [-9, -3, 6, 2, 8, '#ff7a2e', 5], [9, 0, 6, 2, 10, '#fff0dc', 4]], '#120603'); scene.environmentIntensity = .75;
  const U = { uT: { value: 0 }, uHand: { value: new THREE.Vector2() } }, LEN = 170, twist = 'float tw=position.y*.022+.35*sin(position.y*.05);';

  /* ---------- fibres: light pulses travel both ways ---------- */
  const lay = Array.from({ length: [170, 250, 300][S.tier] }, (_, i) => [rnd(Math.PI * 2), 4.5 + rnd() ** 2 * 2.6, i % 6 ? rnd(.025, .07) : rnd(.11, .2)]);
  const g = new THREE.CylinderGeometry(1, 1, LEN, S.tier === 2 ? 7 : 5, S.tier === 2 ? 110 : 80, true); g.setAttribute('aF', new THREE.InstancedBufferAttribute(new Float32Array(lay.flat()), 3));
  inst(g, extend(new THREE.MeshPhysicalMaterial({ color: '#3b1a0c', roughness: .3, clearcoat: .8, metalness: .2 }), U, {
    vHead: `attribute vec3 aF;uniform float uT;varying float vD;flat varying float vI;${NOISE}`, vBody: `${twist}float an=aF.x+tw,ra=aF.y+.35*sin(position.y*.11+aF.x*5.);vD=position.y;vI=float(gl_InstanceID);transformed=vec3(cos(an)*ra+position.x*aF.z,sin(an)*ra+position.z*aF.z,-position.y);`,
    fHead: `varying float vD;flat varying float vI;uniform float uT;${NOISE}`, fGlow: 'float sp=8.+h1(vI)*26.,per=14.+h1(vI*3.)*26.,dr=h1(vI*9.)>.4?1.:-1.;float ph=fract((vD*dr-uT*sp)/per+h1(vI*7.));float pu=smoothstep(.7,.99,ph)*smoothstep(1.,.99,ph);totalEmissiveRadiance+=mix(vec3(2.6,.75,.14),vec3(2.4,1.7,1.),step(.8,h1(vI*4.)))*pu*(1.-step(.8,h1(vI*11.)))+vec3(.05,.014,.004);float bad=step(.8,h1(vI*11.)),seg=fract((vD+40.)/30.);totalEmissiveRadiance+=bad*vec3(4.2,.1,.08)*smoothstep(.6,.99,fract((vD+uT*(10.+h1(vI)*14.))/15.+h1(vI*7.)))*smoothstep(.0,.12,seg);' }), lay, () => M.makeTranslation(0, 0, -LEN / 2 + 25), false);
  const wall = add(new THREE.CylinderGeometry(7.6, 7.6, LEN, 48, 1, true).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#160905', side: THREE.BackSide, roughness: .7 }), 0, 0, -LEN / 2 + 25); wall.castShadow = false;
  const ribs = Array.from({ length: 24 }, (_, i) => 18 - i * 6.5); inst(new THREE.TorusGeometry(7.4, .13, 8, 64), new THREE.MeshStandardMaterial({ color: '#8a4a26', metalness: 1, roughness: .35 }), ribs, (z) => M.makeTranslation(0, 0, z), false);

  /* ---------- gates: copper wound rings ---------- */
  const gate = (k) => -20 - k * 30, copper = extend(new THREE.MeshStandardMaterial({ color: '#e07a3c', metalness: 1, roughness: .2 }), U, {}), core = new THREE.MeshPhysicalMaterial({ color: '#1a0c07', roughness: .45, clearcoat: .5 });
  const rings = [0, 1, 2].map((k) => { const G = new THREE.Group(); G.position.z = gate(k); scene.add(G); add(new THREE.TorusGeometry(3.05, .42, 20, 110), core, 0, 0, 0, G);
    inst(new THREE.TorusGeometry(.53, .07, S.tier ? 8 : 6, S.tier ? 24 : 18), copper, Array.from({ length: 84 }, (_, i) => i / 84 * Math.PI * 2), (a) => M.compose(V.set(Math.cos(a) * 3.05, Math.sin(a) * 3.05, 0), Q.setFromUnitVectors(Z, new THREE.Vector3(-Math.sin(a), Math.cos(a), 0)), W.set(1, 1, 1)), false, G);
    const line = new THREE.Mesh(new THREE.TorusGeometry(2.36, .028, 8, 120), new THREE.MeshBasicMaterial({ color: '#000' })); G.add(line); const l = new THREE.PointLight('#ff9a4a', 0, 14, 1.4); l.position.z = 1.2; G.add(l); return { G, line, l, v: 0 }; });
  const sun = new THREE.Mesh(new THREE.CircleGeometry(9, 48), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float uT;void main(){float r=length(u);float a=exp(-r*r*7.)*1.3+exp(-r*r*70.)*2.;gl_FragColor=vec4(vec3(1.7,.72,.24)*a*smoothstep(1.,.6,r)*(.92+.08*sin(uT*3.)),smoothstep(1.,.2,r));}' })); sun.position.z = -128; scene.add(sun); const fill = new THREE.PointLight('#ffb27a', 14, 26, 1.3); scene.add(fill);

  const shots = { tunnel: [[0, 0, 2], [0, 0, -40], 1] }; rings.forEach((_, k) => { shots['gate' + k] = [[0, 0, gate(k) + 11.5], [0, 0, gate(k) - 6], 1]; }); shots.exit = [[0, 0, gate(2) - 9], [0, 0, -128], 1];
  return { scene, shots, raise: .1, look: { fov: 46, exposure: 1.1, bloom: [.4, .65, 1.05] }, move: { orbit: .035, drift: .015, lift: .5, swing: 0, pull: .22 },
    frame({ t, dt, weight, A }) { U.uT.value = t; fill.position.set(0, 1, A.z - 5); rings.forEach((r, k) => { const w = weight('gate' + k) + weight('tunnel') * .4; r.v = still ? w : damp(r.v, w, 5, dt); r.G.rotation.z = t * (.05 + .1 * r.v) * (k % 2 ? -1 : 1); r.l.intensity = 6 + r.v * 34; r.line.material.color.setRGB(.6 + 4 * r.v, .22 + 1.8 * r.v, .05 + .6 * r.v); }); }
  };
}
