// @ts-nocheck
// Projects: a server aisle with one live screen per project, ending at a field of 4,267 CTF players.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { studio, damp, smooth, lerp } from '../stage.js';
import { displays } from '../displays.js';
import { NOISE, M, Q, V, W, Y, seeded, builder, extend } from '../kit.js';

export default function ({ S, still, data: { screens: titles } }) {
  const scene = new THREE.Scene(), { add, inst } = builder(scene), rnd = seeded(11), cold = new THREE.Color('#050b14'), hot = new THREE.Color('#12040a'), BG = cold.clone(); scene.background = BG; scene.fog = new THREE.FogExp2(BG, .021);
  scene.environment = studio(S.renderer, [[0, 12, 0, 3, 24, '#e4f2ff', 6], [-10, 2, 4, 2, 10, '#5fb4ff', 3], [10, 2, -4, 2, 10, '#5fb4ff', 3]], '#04080e'); scene.environmentIntensity = .6;
  const U = { uT: { value: 0 }, uCur: { value: new THREE.Vector3(99, 0, 99) } }, END = -143, half = 4.1;

  /* ---------- racks, mirrored below a polished floor ---------- */
  const units = []; for (const s of [-1, 1]) for (let z = 10; z > END; z -= 2.3) { let y = .25; while (y < 6.5) { const h = rnd() > .72 ? .62 : .3; units.push([s, y + h / 2, z, h, rnd()]); y += h + .05; } }
  const both = units.flatMap((u) => [u, [u[0], -u[1], u[2], u[3], u[4]]]), dark = new THREE.MeshStandardMaterial({ color: '#141a22', metalness: .85, roughness: .38 });
  inst(new THREE.BoxGeometry(1.6, 1, 2.05), dark, both, (u) => M.compose(V.set(u[0] * (half + .8), u[1], u[2]), Q.identity(), W.set(1, u[3], 1)), false);
  const face = new THREE.PlaneGeometry(2.05, 1); face.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(both.flatMap((u) => [u[4], u[3], u[1] < 0 ? -1 : 1])), 3));
  inst(face, new THREE.ShaderMaterial({ uniforms: { ...U, fogC: { value: BG } }, vertexShader: 'attribute vec3 aK;varying vec2 u;flat varying vec3 k;varying float d;void main(){u=uv;k=aK;vec4 m=viewMatrix*instanceMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec2 u;flat varying vec3 k;varying float d;uniform float uT;uniform vec3 fogC;${NOISE}
    void main(){vec2 p=vec2(u.x*2.05,(k.z<0.?1.-u.y:u.y)*k.y);vec3 c=vec3(.012,.017,.024);float r=k.x;vec2 g=p*vec2(9.,13.),f=abs(fract(g)-.5),id=floor(g);
      if(r<.5){float vent=step(length(fract(p*22.)-.5),.32)*step(.55,p.x);c-=vent*.01;float led=step(max(f.x,f.y),.26)*step(p.x,.5)*step(.1,p.y)*step(p.y,.26);float on=step(.35,h2(id+r*91.+floor(uT*(2.+r*9.))));c+=led*on*(h2(id+r*7.)>.93?vec3(2.4,.5,.2):vec3(.35,1.3,2.6));}
      else if(r<.8){vec2 b=vec2(p.x*4.4,p.y*2.6);vec2 q=abs(fract(b)-.5);c+=vec3(.03,.038,.05)*step(max(q.x,q.y),.42);float l=step(abs(fract(b.x)-.84),.035)*step(abs(fract(b.y)-.5),.2);c+=l*vec3(.25,1.1,2.2)*step(.3,h2(floor(b)+r*31.+floor(uT*(1.+r*4.))));}
      else{float bar=step(abs(p.y-k.y*.5),.022)*step(.14,p.x)*step(p.x,1.9);c+=bar*vec3(.4,1.2,2.4)*(.35+.65*smoothstep(.7,1.,sin(p.x*2.5-uT*(1.5+r*2.)+r*50.)));}
      c+=vec3(.05,.08,.12)*step(k.y-.02,p.y);gl_FragColor=vec4(mix(fogC,c,exp(-d*d*.00044)),1.);}` }), both, (u) => M.compose(V.set(u[0] * (half - .012), u[1], u[2]), Q.setFromAxisAngle(Y, -u[0] * Math.PI / 2), W.set(1, u[3], 1)), false);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 260), new THREE.MeshStandardMaterial({ color: '#060a10', metalness: .4, roughness: .32, transparent: true, opacity: .84 })); floor.rotation.x = -Math.PI / 2; floor.position.z = -90; floor.renderOrder = 1; scene.add(floor);
  const strips = []; for (let z = 6; z > END; z -= 7) strips.push([7.6, z], [-7.6, z]); inst(new THREE.BoxGeometry(.5, .06, 4.6), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.3, 2.9, 3.4) }), strips, (p) => M.makeTranslation(0, p[0], p[1]), false);
  // cables overhead carry traffic down the aisle
  const lines = Array.from({ length: 34 }, (_, i) => [(i % 2 ? 1 : -1) * rnd(1.3, 3.8), rnd(6.8, 7.4), i]), cg = new THREE.CylinderGeometry(.045, .045, 162, 6).rotateX(Math.PI / 2);
  inst(cg, extend(new THREE.MeshStandardMaterial({ color: '#16202b', roughness: .5 }), U, { vHead: 'varying float vZ;flat varying float vI;', vBody: 'vZ=position.z;vI=float(gl_InstanceID);', fHead: `varying float vZ;flat varying float vI;uniform float uT;${NOISE}`, fGlow: 'float ph=fract((vZ+uT*(9.+h1(vI)*22.)*(h1(vI*3.)>.5?1.:-1.))/(18.+h1(vI*5.)*20.));totalEmissiveRadiance+=vec3(.5,1.7,3.4)*smoothstep(.9,1.,ph);' }), lines, (l) => M.makeTranslation(l[0], l[1], -63), false);

  /* ---------- one hanging screen per project ---------- */
  const side = (k) => (k % 2 ? -1 : 1), at = (k) => -12 - k * 21, bezel = new THREE.MeshStandardMaterial({ color: '#0c1016', metalness: .9, roughness: .3 });
  const screens = displays(titles).map((d, k) => { d.draw(6); const tex = new THREE.CanvasTexture(d.canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.repeat.set(.61, 1); tex.offset.set(.39, 0);
    const G = new THREE.Group(); G.position.set(side(k) * 1.75, 3.45, at(k)); G.rotation.y = -side(k) * .3; scene.add(G); add(new RoundedBoxGeometry(4.34, 4.02, .18, 3, .07), bezel, 0, 0, -.1, G); for (const x of [-1.6, 1.6]) add(new THREE.CylinderGeometry(.035, .035, 3), bezel, x, 3.4, -.1, G);
    const mat = new THREE.MeshBasicMaterial({ map: tex }), pic = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 3.78), mat); G.add(pic); const twin = new THREE.Mesh(pic.geometry, new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })); twin.position.set(G.position.x, -3.45, at(k)); twin.rotation.y = G.rotation.y; twin.scale.y = -1; scene.add(twin);
    const edge = new THREE.MeshBasicMaterial({ color: new THREE.Color(.7, 1.9, 3.2) }); for (const y of [-1.93, 1.93]) { const e = add(new THREE.BoxGeometry(4.14, .025, .02), edge, 0, y, .01, G); e.castShadow = false; }
    return { d, tex, mat, twin: twin.material, k, v: 0 }; });
  const glow = new THREE.PointLight('#7cc6ff', 0, 16, 1.5); scene.add(glow); const top = new THREE.DirectionalLight('#dbeaff', .9); top.position.set(3, 12, 4); scene.add(top);

  /* ---------- 4,267 pins, first place in the middle, one of them red ---------- */
  const PZ = -167, all = []; for (let i = -40; i <= 40; i++) for (let j = -40; j <= 40; j++) all.push([i * .4, j * .4]); all.sort((a, b) => a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2 || a[0] - b[0]); const field = all.slice(0, 4267), mine = field[235];
  const crowd = inst(new THREE.CylinderGeometry(.115, .115, 1.7, S.tier === 2 ? 12 : 8), extend(new THREE.MeshStandardMaterial({ color: '#aeb9c6', metalness: 1, roughness: .26 }), U, { vHead: 'uniform float uT;uniform vec3 uCur;varying float vK,vR;', vBody: `vec3 o=instanceMatrix[3].xyz;vK=0.;vec2 q=o.xz-vec2(${mine[0].toFixed(2)},${(PZ + mine[1]).toFixed(2)});float rr=length(q);transformed.y+=sin(rr*1.1-uT*2.2)*.16+.75*exp(-dot(o.xz-uCur.xz,o.xz-uCur.xz)*.35);vR=exp(-pow(fract(uT*.22)*19.-rr,2.)*.6)*exp(-rr*.1);if(gl_InstanceID==235){vK=1.;transformed.xz*=1.8;transformed.y=position.y+1.25;}`, fHead: 'varying float vK,vR;', fGlow: 'totalEmissiveRadiance+=vec3(1.5,.05,.04)*vR;if(vK>.5){diffuseColor.rgb=vec3(.7,.02,.01);totalEmissiveRadiance+=vec3(2.,.04,.02);}' }), field, (p) => M.makeTranslation(p[0], .75, PZ + p[1]), false);
  add(new RoundedBoxGeometry(33, .5, 33, 4, .15), new THREE.MeshStandardMaterial({ color: '#0b0d12', metalness: .6, roughness: .5 }), 0, .1, PZ); const mark = new THREE.PointLight('#ff2a18', 34, 13, 1.5); mark.position.set(mine[0], 3.8, PZ + mine[1]); scene.add(mark);

  const shots = { aisle: [[0, 2.5, 7], [0, 3, -14], 1], pins: [[-6, 9.5, PZ + 15], [-1, .6, PZ + .5]], ranks: [[9, 15, PZ + 22], [0, 0, PZ - 1]] }; screens.forEach((s) => { shots['screen' + s.k] = [[-side(s.k) * 1.5, 3.1, at(s.k) + 9.2], [side(s.k) * .75, 3.15, at(s.k)], 1.25]; });
  const ray = new THREE.Raycaster(), low = new THREE.Plane(Y, -1.5), hit = new THREE.Vector3(); let drawn = 0;
  return { scene, shots, raise: .12, look: { fov: 46, exposure: 1.1, bloom: [.34, .6, 1.1] }, move: { orbit: .1, drift: .02, lift: .4, swing: 0, pull: 1.1, floor: .6 },
    // stay clear of the screen being passed before crossing to the other side
    path(A, B, A2, B2, e) { const x = lerp(A.x, A2.x, smooth(.5, .95, e)), bx = lerp(B.x, B2.x, smooth(.3, .95, e)); A.lerp(A2, e); B.lerp(B2, e); A.x = x; B.x = bx; },
    frame({ t, dt, weight, A }) {
      crowd.visible = A.z < -58; // hidden by fog until then
      U.uT.value = t; const red = still ? +(weight('pins') + weight('ranks') > .5) : smooth(END + 14, END - 8, A.z); BG.lerpColors(cold, hot, red); top.color.set('#dbeaff').lerp(hot, red * .4); scene.fog.density = lerp(.021, .014, red);
      ray.setFromCamera(S.ptr, S.camera); if (S.touched && ray.ray.intersectPlane(low, hit)) U.uCur.value.copy(hit);
      glow.intensity = 0; screens.forEach((s) => { const w = weight('screen' + s.k); s.v = still ? 1.1 : damp(s.v, .7 + smooth(.1, .8, w) * .6, 5, dt); s.mat.color.setRGB(s.v * 2.1, s.v * 2.3, s.v * 2.6); s.twin.color.copy(s.mat.color).multiplyScalar(.7); if (w > .1) { glow.position.set(side(s.k) * .6, 3.2, at(s.k) + 2.4); glow.intensity = s.v * 16; if (Math.abs(t - drawn) > .04) { s.d.draw(t); s.tex.needsUpdate = true; drawn = t; } } });
    }
  };
}
