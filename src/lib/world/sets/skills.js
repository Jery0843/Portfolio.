// @ts-nocheck
// Skills: a mechanical keyboard with one key per skill. Press a key to read about it.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { studio, damp } from '../stage.js';
import { NOISE, M, Q, V, W, Y, builder, sheet, extend, wrapText } from '../kit.js';

export default function ({ S, still, board, data: { skills } }) {
  const scene = new THREE.Scene(), { add, inst } = builder(scene), BG = new THREE.Color('#15191a'); scene.background = BG; scene.fog = new THREE.FogExp2(BG, .014);
  scene.environment = studio(S.renderer, [[-8, 9, -6, 14, 3, '#ffffff', 5], [9, 7, 2, 3, 12, '#e6f0ff', 3], [0, 6, 12, 16, 2, '#ffffff', 1.5]], '#181c1e'); scene.environmentIntensity = .8;
  const sun = new THREE.DirectionalLight('#ffffff', 2.1); sun.position.set(-7, 12, -5); sun.castShadow = true; sun.shadow.mapSize.set(S.q.shadow, S.q.shadow); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 5; Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 34 }); scene.add(sun);
  const slim = innerWidth < 900 && innerHeight > innerWidth, PER = slim ? 6 : 11, LINES = Math.ceil(skills.length / PER), mid = (LINES - 1) / 2, CW = PER * 1.06 + 1.74, CD = LINES * 1.06 + 1.4, keys = skills.map((s, i) => { const r = Math.floor(i / PER), n = Math.min(PER, skills.length - r * PER); return { s, x: (i % PER - (n - 1) / 2) * 1.06 + (slim ? 0 : (r - mid) * .14), z: (r - mid) * 1.06, d: 0, l: 0, hold: 0 }; });
  const RIP = 6, U = { uT: { value: 0 }, uR: { value: Array.from({ length: RIP }, () => new THREE.Vector3(0, 0, -99)) }, uMap: { value: null } }, wave = `uniform vec3 uR[${RIP}];uniform float uT;${NOISE}float rip(vec2 p){float s=0.;for(int i=0;i<${RIP};i++){float a=uT-uR[i].z;if(a<0.||a>1.6)continue;s+=exp(-sq((distance(p,uR[i].xy)-a*6.)*1.5))*exp(-a*2.4);}return min(s,1.4);}`;

  /* ---------- keycaps: legends are lit from below ---------- */
  const COL = 9, ROW = Math.ceil(skills.length / COL), CELL = 256;
  U.uMap.value = sheet(COL * CELL, ROW * CELL, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; skills.forEach((s, i) => { const X = i % COL * CELL, Y0 = Math.floor(i / COL) * CELL; wrapText(x, s.name.replace('/', '/ '), X + 3, Y0 + 14, CELL - 6, CELL - 28, 60, (z) => `750 ${z}px "Manrope Variable"`, 'center'); }); });
  const cap = new RoundedBoxGeometry(.98, .56, .98, S.tier ? 4 : 3, .11), look = new THREE.InstancedBufferAttribute(new Float32Array(keys.length * 2), 2); cap.setAttribute('aL', look);
  const capM = extend(new THREE.MeshPhysicalMaterial({ color: '#25292b', roughness: .52, clearcoat: .25, clearcoatRoughness: .5 }), U, {
    vHead: 'attribute vec2 aL;varying vec3 vP;varying vec2 vL,vO;flat varying float vI;', vBody: 'float up=smoothstep(-.28,.28,position.y);transformed.xz*=mix(1.,.82,up);transformed.y-=.05*up*(1.-dot(position.xz,position.xz)*2.5);vP=position;vL=aL;vI=float(gl_InstanceID);vO=instanceMatrix[3].xz;',
    fHead: `varying vec3 vP;varying vec2 vL,vO;flat varying float vI;uniform sampler2D uMap;${wave}`,
    fColor: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.72,.1),vL.y*.9);',
    fGlow: `vec2 q=vP.xz/.8+.5;q.y=1.-q.y;vec2 cell=vec2(mod(vI,${COL}.),${ROW}.-1.-floor(vI/${COL}.));float t=(vP.y>.2&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)?texture2D(uMap,(cell+q)/vec2(${COL}.,${ROW}.)).r:0.;float wv=rip(vO);vec3 lime=vec3(.62,1.5,.2);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.),min(1.,t*1.6)*vL.y);totalEmissiveRadiance+=(lime*(.16+vL.x*.95+wv*.7)*t)*(1.-vL.y)+lime*(smoothstep(-.02,-.28,vP.y)*(.05+vL.x*.22+wv*.6))+lime*vL.y*.12*(1.-t);` });
  const caps = inst(cap, capM, keys, (k) => M.makeTranslation(k.x, .7, k.z));

  /* ---------- case, plate and glow underneath ---------- */
  const metal = new THREE.MeshStandardMaterial({ color: '#585f63', metalness: .95, roughness: .34 }); add(new RoundedBoxGeometry(CW, .7, CD, 6, .28), metal, 0, -.12, 0); add(new RoundedBoxGeometry(CW - .8, .1, CD - .8, 4, .05), new THREE.MeshStandardMaterial({ color: '#0b0d0d', roughness: .8 }), 0, .23, 0);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(CW - 1.1, CD - 1.1), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `varying vec2 p;${wave}void main(){float e=smoothstep(${(CW / 2 - .55).toFixed(2)},${(CW / 2 - 1.1).toFixed(2)},abs(p.x))*smoothstep(${(CD / 2 - .55).toFixed(2)},${(CD / 2 - .95).toFixed(2)},abs(p.y));gl_FragColor=vec4(vec3(.5,1.3,.14)*(.13+rip(p)*1.5)*e,1.);}` })); plate.rotation.x = -Math.PI / 2; plate.position.y = .3; scene.add(plate);
  const desk = add(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: '#24292b', roughness: .72, metalness: .15 }), 0, -.48, 0); desk.rotation.x = -Math.PI / 2; const cable = new THREE.CatmullRomCurve3([[-5, 0, -3.2], [-5.1, -.1, -4.6], [-4.7, -.3, -6], [-5.7, -.3, -8], [-5.2, -.3, -13], [-6, -.3, -30]].map((p) => new THREE.Vector3(p[0] + (slim ? 3 : 0), p[1], p[2] + 3.35 - CD / 2))); add(new THREE.TubeGeometry(cable, 120, .12, 12), new THREE.MeshStandardMaterial({ color: '#8fd23c', roughness: .6 }));
  const under = new THREE.PointLight('#a6ff4d', 9, 9, 1.6); under.position.set(0, 1.9, 3.6); scene.add(under);

  const ray = new THREE.Raycaster(), top = new THREE.Plane(Y, -.95), hit = new THREE.Vector3(); let was = 1e9, moved = true, rip = 0, next = 1.2, rest = 0;
  const under$ = (at) => { ray.setFromCamera(at, S.camera); if (!ray.ray.intersectPlane(top, hit)) return -1; return keys.findIndex((k) => Math.abs(hit.x - k.x) < .52 && Math.abs(hit.z - k.z) < .52); };
  const press = (i, big) => { keys[i].hold = .16; if (still) return; const r = U.uR.value[rip++ % RIP]; r.set(keys[i].x, keys[i].z, S.t); if (big) rest = S.t + 5; };
  return { scene, shadows: () => moved, raise: .07, aside: .2, look: { fov: 32, exposure: 1.05, bloom: [.22, .5, 1.1], vignette: .55, tilt: .003 }, move: { orbit: .16, drift: .04, lift: 1, swing: .6, pull: .35, floor: 2 },
    shots: { keyboard: [[0, 14.5, 12.2], [0, 0, .55], 1.72], desk: [[-9.5, 8.8, 13], [0, 0, 0], 1.7] },
    tap(at) { const i = under$(at); if (i < 0) return; press(i, true); board.skill = i; }, info: () => ({ skill: board.skill }),
    frame({ t, dt }) { U.uT.value = t; const shown = keys.map((k) => board.skillGroup === 'All' || k.s.category === board.skillGroup), hover = S.touched && S.over ? under$(S.raw) : -1; document.documentElement.style.cursor = hover >= 0 ? 'pointer' : '';
      // it types by itself until someone touches it
      if (!S.paused && t > next) { next = t + .16 + Math.random() * .5; if (t > rest) { const can = keys.map((_, i) => i).filter((i) => shown[i]); press(can[Math.floor(Math.random() * can.length)]); } }
      keys.forEach((k, i) => { k.hold -= S.step; const sel = i === board.skill, down = k.hold > 0 ? .2 : hover === i ? .1 : 0; k.d = still ? down : damp(k.d, down, down > k.d ? 34 : 13, dt); k.l = still ? +shown[i] : damp(k.l, shown[i] ? 1 : 0, 6 - (i % 9) * .4, dt); k.s2 = still ? +sel : damp(k.s2 ?? 0, sel ? 1 : 0, 9, dt); look.setXY(i, k.l, k.s2); caps.setMatrixAt(i, M.compose(V.set(k.x, .72 - k.d - (1 - k.l) * .12 + k.s2 * .1, k.z), Q.identity(), W.set(1, 1, 1))); }); look.needsUpdate = caps.instanceMatrix.needsUpdate = true; const sum = keys.reduce((a, k, i) => a + (k.d + k.l + k.s2) * (i + 1), 0); moved = Math.abs(sum - was) > .004; if (moved) was = sum; }
  };
}
