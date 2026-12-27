// @ts-nocheck
// Home: a gold processor under a hexagonal shield, attacked from every side.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { studio, smooth, clamp, damp } from '../stage.js';
import { displays } from '../displays.js';

export default function ({ S, still, data: { chips: names } }) {
  const { camera, renderer } = S, scene = new THREE.Scene(), BG = new THREE.Color('#030a07'); scene.background = BG; scene.fog = new THREE.FogExp2(BG, .02);
  scene.environment = studio(renderer, [[-9, 9, -8, 16, 3, '#ffdca8', 7], [10, 7, -6, 3, 12, '#ffe9c9', 5], [0, 12, 8, 12, 2, '#bfffe0', 2]], '#04100b'); scene.environmentIntensity = .5;
  const sun = new THREE.DirectionalLight('#ffe2b8', 1.9); sun.castShadow = true; sun.shadow.mapSize.set(S.q.shadow, S.q.shadow); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; sun.shadow.radius = 4; Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 80 }); scene.add(sun, sun.target);
  const RS = 6.7, NI = 8, U = { uT: { value: 0 }, uPow: { value: 0 }, uImp: { value: Array.from({ length: NI }, () => new THREE.Vector4(0, 1, 0, -99)) }, uPtr: { value: new THREE.Vector3(0, 1, 0) }, uCur: { value: new THREE.Vector3(999, 0, 0) } };
  const N = 'float sq(float x){return x*x;}float h1(float n){return fract(sin(n)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}';
  let seed = 7; const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const v = seed / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), W = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);

  /* ---------- the board: solder mask with copper showing through ---------- */
  const tile = document.createElement('canvas'); tile.width = tile.height = 1024; const g = tile.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < 74; i++) { let x = Math.round(rnd(64)) * 16, y = Math.round(rnd(64)) * 16, d = Math.floor(rnd(4)) * 2; const pts = [[x, y]]; for (let k = 0; k < 4; k++) { const l = Math.round(rnd(3, 16)) * 16, a = d * Math.PI / 4; x += Math.round(Math.cos(a)) * l; y += Math.round(Math.sin(a)) * l; pts.push([x, y]); d += rnd() > .5 ? 1 : -1; } for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) { g.strokeStyle = g.fillStyle = '#8a8a8a'; g.lineWidth = i % 7 ? 5 : 12; g.beginPath(); pts.forEach((p, k) => g[k ? 'lineTo' : 'moveTo'](p[0] + ox, p[1] + oy)); g.stroke(); for (const p of [pts[0], pts[4]]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(p[0] + ox, p[1] + oy, 10, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(p[0] + ox, p[1] + oy, 4, 0, 7); g.fill(); } } }
  const tt = new THREE.CanvasTexture(tile); tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(20, 12); tt.anisotropy = 8;
  const boardM = new THREE.MeshPhysicalMaterial({ color: '#0a3a28', roughness: .62, metalness: .1, clearcoat: .2, clearcoatRoughness: .5, envMapIntensity: .3, bumpMap: tt, bumpScale: 2.2 });
  boardM.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', 'float cu=texture2D(bumpMap,vBumpMapUv).r;diffuseColor.rgb=mix(diffuseColor.rgb*.55,vec3(.05,.27,.17),cu*.8);'); };
  const board = new THREE.Mesh(new THREE.PlaneGeometry(262, 157), boardM); board.rotation.x = -Math.PI / 2; board.position.x = 54; board.receiveShadow = true; scene.add(board);

  /* ---------- raised gold traces that carry light ---------- */
  const seg = []; let tid = 0;
  const route = (pts, w, dir = 1) => { tid++; let s = 0; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], l = Math.hypot(c - a, d - b); seg.push([(a + c) / 2, (b + d) / 2, Math.atan2(-(d - b), c - a), l + w * .42, w, s, tid, dir]); s += l; } return pts.at(-1); };
  const vias = [], pins = [], via = (p) => vias.push(p);
  // fan out from every side of the main chip, turning at 45 degrees like a real layout
  for (let q = 0; q < 4; q++) for (let i = 0; i < 26; i++) { const u = (i - 12.5) * .2, k = Math.abs(u) / 2.6, sg = Math.sign(u), a = 3.1, b1 = 5 + (1 - k) * 2.2, sp = k * 5.2 + .4, e = 15 + rnd(24), rot = ([x, z]) => q === 0 ? [x, z] : q === 1 ? [-z, x] : q === 2 ? [-x, -z] : [z, -x];
    if (q === 0 && i > 5 && i < 20) continue; const P = [[a, u], [b1, u], [b1 + sp, u + sg * sp], [e, u + sg * sp]]; if (rnd() > .4) { const j = rnd(1, 4); P.push([e + j, u + sg * (sp + j)], [e + j + rnd(3, 12), u + sg * (sp + j)]); } via(route(P.map(rot), .085, i % 3 ? -1 : 1)); pins.push([...rot([3.18, u]), q * Math.PI / 2]); }
  // the main bus: runs the whole length of the board, past every part
  const X = [27, 46, 65, 84, 103], side = (i) => (i % 2 ? 1 : -1);
  for (let i = 0; i < 14; i++) { const u = (i - 6.5) * .2; pins.push([3.18, u, 0]); route([[3.1, u], [15, u], [17 + u, u * 1.6], [150, u * 1.6]], .1, i % 4 ? 1 : -1); }
  X.forEach((x, k) => { const zc = side(k) * 5.6; for (let i = 0; i < 12; i++) { const u = (i - 5.5) * .27, z0 = side(k) * 2.4, h = Math.abs(zc) - 2.35; route([[x - 9 + u, side(k) * (1.3 + (i % 3) * .1)], [x - 9 + u + (z0 ? 1 : 0), z0], [x - 5 + u, z0], [x - 4 + u + .7, zc - side(k) * 1.4 + u * .7], [x - 2.3, zc + u]], .08, 1); pins.push([x - 2.4, zc + u, 0], [x + 2.4, zc + u, 0]); const o = x + 2.3; via(route([[o, zc + u], [o + 1.2, zc + u], [o + 1.8 + i * .2, zc + u + side(k) * (.6 + i * .2)], [o + 4 + rnd(6), zc + u + side(k) * (.6 + i * .2)]], .08, 1)); } });
  const segM = new THREE.MeshStandardMaterial({ color: '#d69a3a', metalness: 1, roughness: .27 }), segG = new THREE.BoxGeometry(1, 1, 1), at = new Float32Array(seg.length * 4); seg.forEach((s, i) => at.set([s[5], s[3], s[6], s[7]], i * 4)); segG.setAttribute('aS', new THREE.InstancedBufferAttribute(at, 4));
  segM.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aS;varying float vD;flat varying float vI,vR;varying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=aS.x+(position.x+.5)*aS.y;vI=aS.z;vR=aS.w;vW=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vD;flat varying float vI,vR;varying vec3 vW;uniform float uT,uPow;uniform vec3 uCur;${N}`).replace('#include <emissivemap_fragment>', `float sp=5.+h1(vI)*7.,per=9.+h1(vI*3.)*16.;float ph=fract((vD-vR*uT*sp)/per+h1(vI*7.));if(vR<0.)ph=1.-ph;float pulse=smoothstep(.72,.985,ph)*smoothstep(1.,.985,ph);float r=length(vW.xz);
      float born=smoothstep(0.,2.,uPow*46.-r);float bad=step(vR,0.)*step(r,60.);pulse*=bad>.5?smoothstep(${RS.toFixed(1)},${(RS + .25).toFixed(2)},r):1.;float near=exp(-sq(distance(vW.xz,uCur.xz)*.45));
      totalEmissiveRadiance+=(bad>.5?vec3(6.,.16,.1):vec3(2.6,1.3,.36))*pulse*born+vec3(1.,.55,.16)*(near*.6+exp(-sq((uPow*46.-r)*.35))*2.*step(uPow,1.9));`); };
  const inst = (geo, mat, list, f, cast = true) => { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((e, i) => { f(e, i); m.setMatrixAt(i, M); }); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
  inst(segG, segM, seg, (s) => M.compose(V.set(s[0], .03, s[1]), Q.setFromAxisAngle(Y, s[2]), W.set(s[3], .06, s[4])), false);
  const gold = new THREE.MeshStandardMaterial({ color: '#e0a848', metalness: 1, roughness: .22 }), black = new THREE.MeshPhysicalMaterial({ color: '#0b0d0c', roughness: .42, clearcoat: .4, clearcoatRoughness: .35 }), steel = new THREE.MeshStandardMaterial({ color: '#c9c2b4', metalness: 1, roughness: .3 });
  inst(new THREE.TorusGeometry(.14, .055, 6, 14).rotateX(Math.PI / 2), gold, vias, (p) => M.makeTranslation(p[0], .05, p[1]), false);
  inst(new RoundedBoxGeometry(.62, .16, .1, 1, .03), gold, pins, (p) => M.compose(V.set(p[0], .16, p[1]), Q.setFromAxisAngle(Y, -p[2]), W.set(1, 1, 1)));

  /* ---------- small parts, kept clear of the shield, the bus and the sockets ---------- */
  const free = (x, z) => Math.hypot(x, z) > 9.5 && Math.abs(z) > 3.1 && !X.some((v, k) => Math.abs(x - v) < 5.4 && Math.abs(z - side(k) * 5.6) < 5), parts = []; for (let i = 0; i < 950; i++) { const x = rnd(-44, 128), z = rnd(-26, 26) * (.4 + rnd(.6)); if (free(x, z)) parts.push([Math.round(x * 2) / 2, Math.round(z * 2) / 2, rnd(), rnd() > .5 ? 0 : Math.PI / 2]); }
  const small = parts.filter((p) => p[2] < .8), ics = parts.filter((p) => p[2] >= .8 && p[2] < .93), cans = parts.filter((p) => p[2] >= .93);
  inst(new RoundedBoxGeometry(.42, .3, .34, 1, .04), new THREE.MeshStandardMaterial({ color: '#6b4a2c', roughness: .5 }), small, (p) => M.compose(V.set(p[0], .16, p[1]), Q.setFromAxisAngle(Y, p[3]), W.set(1, 1, 1)));
  inst(new RoundedBoxGeometry(.7, .32, .36, 1, .05), steel, small, (p) => M.compose(V.set(p[0], .155, p[1]), Q.setFromAxisAngle(Y, p[3]), W.set(1, .92, .94)));
  inst(new RoundedBoxGeometry(.4, .34, .38, 1, .03), black, small, (p) => M.compose(V.set(p[0], .165, p[1]), Q.setFromAxisAngle(Y, p[3]), W.set(1, 1, 1)));
  inst(new RoundedBoxGeometry(1.5, .4, 1.1, 3, .06), black, ics, (p) => M.compose(V.set(p[0], .24, p[1]), Q.setFromAxisAngle(Y, p[3]), W.set(1, 1, 1)));
  inst(new THREE.CylinderGeometry(.48, .48, 1.5, 32), new THREE.MeshPhysicalMaterial({ color: '#10221b', roughness: .35, clearcoat: .7 }), cans, (p) => M.makeTranslation(p[0], .76, p[1])); inst(new THREE.CylinderGeometry(.42, .46, .08, 32), steel, cans, (p) => M.makeTranslation(p[0], 1.54, p[1]));

  /* ---------- the processor, engraved ---------- */
  const lidC = document.createElement('canvas'); lidC.width = lidC.height = 1024; const c = lidC.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 1024, 1024); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '134px Michroma'; c.fillText('0xJerry', 512, 548); c.strokeStyle = '#fff'; c.lineWidth = 7; c.strokeRect(74, 74, 876, 876); c.beginPath(); c.arc(140, 884, 20, 0, 7); c.fill();
  const lidT = new THREE.CanvasTexture(lidC); lidT.anisotropy = 16;
  const lidM = new THREE.MeshPhysicalMaterial({ color: '#1b1c1a', metalness: .95, roughness: .34, clearcoat: .3, bumpMap: lidT, bumpScale: -3, emissive: '#ffb44a', emissiveMap: lidT, emissiveIntensity: 0 });
  const cpu = new THREE.Group(), add = (geo, mat, x, y, z, p = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; }; scene.add(cpu);
  add(new RoundedBoxGeometry(6, .5, 6, 4, .08), black, 0, .32, 0, cpu); add(new RoundedBoxGeometry(5, .5, 5, 5, .14), new THREE.MeshPhysicalMaterial({ color: '#1b1c1a', metalness: .95, roughness: .3 }), 0, .72, 0, cpu); const lid = add(new THREE.PlaneGeometry(4.75, 4.75), lidM, 0, .975, 0, cpu); lid.rotation.x = -Math.PI / 2; lid.castShadow = false;
  const heart = new THREE.PointLight('#ffb867', 0, 18, 1.7); heart.position.set(0, 3.4, 0); scene.add(heart);

  /* ---------- the shield: hexagonal cells that answer every hit ---------- */
  const shield = new THREE.Mesh(new THREE.SphereGeometry(RS, 96, 40, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 d,n,e;void main(){d=normalize(position);vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec3 d,n,e;uniform float uT,uPow;uniform vec4 uImp[${NI}];uniform vec3 uPtr;${N}
      vec4 hex(vec2 p){vec2 r=vec2(1.,1.7320508),h=r*.5,a=mod(p,r)-h,b=mod(p-h,r)-h,g=dot(a,a)<dot(b,b)?a:b;vec2 q=abs(g);return vec4(.5-max(dot(q,normalize(r)),q.x),0.,p-g);}
      void main(){vec3 D=normalize(d);vec2 p=D.xz/sqrt(1.+D.y)*11.;vec4 h=hex(p);float aa=fwidth(p.x)+fwidth(p.y);float line=1.-smoothstep(.022,.022+aa*.8,h.x),fill=smoothstep(.03,.2,h.x);float id=h2(h.zw+.5);
        float f=pow(clamp(1.-abs(dot(normalize(n),normalize(e))),0.,1.),2.6);float up=smoothstep(0.,.25,uPow*1.5-.55-D.y*.8+id*.12);
        float hit=0.,ring=0.;for(int i=0;i<${NI};i++){float age=uT-uImp[i].w;if(age<0.||age>2.2)continue;float a=acos(clamp(dot(D,uImp[i].xyz),-1.,1.));hit+=exp(-a*a*(16.-age*3.))*exp(-age*2.6);ring+=exp(-sq((a-age*1.15)*9.))*exp(-age*2.1);}
        hit=min(hit,.85);ring=min(ring,1.);float near=exp(-sq(acos(clamp(dot(D,uPtr),-1.,1.))*3.4));float tw=step(.94,h2(h.zw+floor(uT*1.6+id*7.)));
        vec3 gold=vec3(1.,.66,.26),red=vec3(1.,.07,.05);vec3 col=gold*(line*(.13+f*.9+near*.8)+f*.2+fill*(tw*.05+near*.13));
        col+=red*(hit*(fill*.75+line*2.6)+ring*(line*2.6+fill*.35));col+=gold*2.4*exp(-D.y*26.)*(.6+.4*sin(atan(D.z,D.x)*40.+uT*3.));gl_FragColor=vec4(col*up*(gl_FrontFacing?1.:.22),1.);}` })); shield.renderOrder = 5; scene.add(shield);

  /* ---------- incoming attacks ---------- */
  const NP = 22, bolts = new THREE.InstancedMesh(new THREE.CylinderGeometry(.035, .006, 1, 8).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, .34, .2), fog: false }), NP), heads = new THREE.InstancedMesh(new RoundedBoxGeometry(.2, .2, .2, 2, .03), new THREE.MeshBasicMaterial({ color: new THREE.Color(12, 1.1, .6) }), NP), NS = 260, sparks = new THREE.InstancedMesh(new THREE.BoxGeometry(.05, .05, .05), new THREE.MeshBasicMaterial({ color: new THREE.Color(8, 1.5, .4) }), NS); for (const m of [bolts, heads, sparks]) { m.frustumCulled = false; scene.add(m); }
  const shot = Array.from({ length: NP }, () => ({ t: 1 })), sp = Array.from({ length: NS }, () => ({ l: 0, p: new THREE.Vector3(), v: new THREE.Vector3() })), flash = new THREE.PointLight('#ff2a18', 0, 22, 1.6); scene.add(flash); let ii = 0, si = 0, next = 2.4;
  const fire = (s, dir, from) => { s.t = 0; s.dur = from ? .42 : 1 + Math.random() * .7; s.d = dir; s.b = dir.clone().multiplyScalar(RS); const a = Math.atan2(dir.z, dir.x) + (Math.random() - .5) * 1.1; s.a = from ?? new THREE.Vector3(Math.cos(a) * 32, 5 + Math.random() * 13, Math.sin(a) * 32); s.m = s.a.clone().lerp(s.b, .55); s.m.y += from ? .4 : 3 + Math.random() * 3; };
  const pos = (s, t, o) => { const k = 1 - t; return o.set(0, 0, 0).addScaledVector(s.a, k * k).addScaledVector(s.m, 2 * k * t).addScaledVector(s.b, t * t); };
  const randDir = () => { const a = Math.random() * Math.PI * 2, y = .16 + Math.random() * .62, r = Math.sqrt(1 - y * y); return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); };
  const sphere = new THREE.Sphere(new THREE.Vector3(), RS), rc = new THREE.Raycaster(), ray = new THREE.Raycaster(), hitV = new THREE.Vector3(); const aim = () => { rc.setFromCamera(S.raw, camera); return rc.ray.intersectSphere(sphere, hitV); };
  let armed = false, fired = 0;
  const tap = () => { if (!armed || !aim() || hitV.y < .2) return; fired++; for (let k = 0; k < 3; k++) { const s = shot.find((q) => q.t >= 1); if (s) fire(s, hitV.clone().normalize().add(new THREE.Vector3((Math.random() - .5) * .12 * k, 0, (Math.random() - .5) * .12 * k)).normalize(), camera.position.clone().add(new THREE.Vector3((Math.random() - .5) * 5, -1.2, 0))); } };

  /* ---------- one processor per project: the lid lifts and the die is a live display ---------- */
  const dies = displays(names).map((d, k) => { const x = X[k], z = side(k) * 5.6, G = new THREE.Group(); G.position.set(x, 0, z); scene.add(G); d.draw(6); const tex = new THREE.CanvasTexture(d.canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.offset.set(.39, 0); tex.repeat.set(.61, 1); d.tex = tex;
    add(new RoundedBoxGeometry(4.4, .5, 4.4, 4, .08), black, 0, .32, 0, G); const u = { t: { value: tex }, p: { value: 0 }, m: { value: new THREE.Matrix3().setUvTransform(.39, 0, .61, 1, 0, 0, 0) } }; const die = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 3.42), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 u;uniform mat3 m;void main(){u=(m*vec3(uv,1.)).xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform float p;void main(){vec3 c=texture2D(t,u).rgb;float l=dot(c,vec3(.25,.45,.3)),r=clamp((c.r-c.b)*2.2,0.,1.);vec3 g=mix(vec3(.003,.009,.006),vec3(1.5,.98,.42),smoothstep(.035,.9,l));g=mix(g,vec3(2.6,.2,.1)*(.3+l),r);gl_FragColor=vec4(g*p,1.);}' })); die.rotation.x = -Math.PI / 2; die.position.y = .585; G.add(die);
    const tc = document.createElement('canvas'); tc.width = tc.height = 512; const y = tc.getContext('2d'); y.fillStyle = '#fff'; y.textAlign = 'center'; const words = names[k].replace(' &', '').split(' '); const fs = Math.min(74, 560 / Math.max(...words.map((w) => w.length))); y.font = `${fs}px Michroma`; words.forEach((w, i) => y.fillText(w, 256, 268 + (i - (words.length - 1) / 2) * fs * 1.35)); const tT = new THREE.CanvasTexture(tc); tT.anisotropy = 8;
    const cap = new THREE.Group(); add(new RoundedBoxGeometry(4, .3, 4, 4, .1), new THREE.MeshPhysicalMaterial({ color: '#23231f', metalness: .95, roughness: .28 }), 0, 0, 0, cap); const pl = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: tT, transparent: true, color: new THREE.Color(1.5, 1, .45) })); pl.rotation.x = -Math.PI / 2; pl.position.y = .156; cap.add(pl); G.add(cap); return { d, u, cap, k, x, z, v: 0 }; });
  const lamp = new THREE.PointLight('#ffb867', 0, 12, 1.7); scene.add(lamp); // one light, carried to whichever processor is open

  const dn = 700, dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: dn * 3 }, () => Math.random()), 3)); const du = { ...U, uC: { value: new THREE.Vector3() }, uPx: { value: 900 } };
  const dust = new THREE.Points(dg, new THREE.ShaderMaterial({ uniforms: du, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'uniform float uT,uPx;uniform vec3 uC;varying float a;void main(){vec3 s=vec3(34.,14.,34.);vec3 p=mod(position*s+vec3(uT*.25,uT*.1,uT*.15)-uC,s)-s*.5+uC;vec4 m=viewMatrix*vec4(p,1.);float d=-m.z,c=abs(d-14.)/14.;a=.3/(1.+c*c*14.)*smoothstep(1.,4.,d);gl_PointSize=clamp(uPx*(.02+.09*c)/max(d,.5),1.,30.);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(vec3(1.,.75,.4)*a*smoothstep(.5,.2,length(gl_PointCoord-.5)),1.);}' })); dust.frustumCulled = false; scene.add(dust);


  const shots = { hero: [[0, 8.2, 22], [0, 1.1, 0], 1.62], inside: [[-9.5, 2.8, 11.5], [0, 2.6, 0]], flank: [[13, 5.5, 13.5], [0, 2.4, 0], 1.6], top: [[0, 23, 13.5], [0, 0, .6], 1.62] };
  X.forEach((x, k) => { shots['chip' + k] = [[x - 1.6 * side(k), 8.2, side(k) * 5.6 + 10.4], [x, 1.1, side(k) * 5.6 - .4], 1.35]; });
  const dir = new THREE.Vector3(), low = new THREE.Plane(Y, -.3); let drawn = 0, was = 1e9, moved = true;

  return { scene, shadows: () => moved, shots, tap, info: () => ({ fired }), look: { fov: 34, exposure: 1.05, bloom: [.26, .55, 1.15], tilt: .009 }, move: { floor: .7, swing: .9, pull: -.4 },
    path(A, B, A2, B2, e) { const hop = A.distanceTo(A2); A.lerp(A2, e); B.lerp(B2, e); A.y += Math.sin(e * Math.PI) * Math.min(6, hop * .1); },
    resize() { du.uPx.value = S.h * renderer.getPixelRatio() * 1.6; },
    frame({ t, dt, step, age, weight, A, B }) {
      if (du.uPx.value === 900) this.resize();
      U.uT.value = t; U.uPow.value = still ? 9 : .45 + age * 1.15; du.uC.value.copy(camera.position); sun.target.position.copy(B); sun.position.copy(B).add(V.set(-13, 15, -13)); lidM.emissiveIntensity = clamp(U.uPow.value - .3) * 2.3; heart.intensity = clamp(U.uPow.value - .2) * 9;
    ray.setFromCamera(S.ptr, camera); if (S.touched && ray.ray.intersectPlane(low, hitV)) U.uCur.value.copy(hitV); if (S.touched && aim()) U.uPtr.value.lerp(dir.copy(hitV).normalize(), 1 - Math.exp(-9 * dt)).normalize();

    // attacks arrive from every side and die on the shield
    const home = Math.hypot(A.x, A.z) < 48; armed = weight('hero') + weight('top') > .5; shield.visible = bolts.visible = heads.visible = sparks.visible = home;
    if (home && !S.paused && t > next) { next = t + .24 + Math.random() * .34; const q = shot.find((q) => q.t >= 1); if (q) fire(q, randDir()); }
    if (still && !ii) for (; ii < 5; ii++) U.uImp.value[ii].set(...randDir().toArray(), 7.75 - ii * .1);
    shot.forEach((q, k) => { M.makeScale(0, 0, 0); let H = M; if (q.t < 1) { q.t = Math.min(1, q.t + step / q.dur); const h = q.t * q.t * .6 + q.t * .4; pos(q, h, V); pos(q, Math.max(0, h - .02), W); dir.copy(V).sub(W).normalize(); Q.setFromUnitVectors(Z, dir); const L = Math.min(5.5, .6 + q.t * 6); W.copy(V).addScaledVector(dir, -L / 2); heads.setMatrixAt(k, M.compose(V, Q, new THREE.Vector3(1, 1, 1.8))); bolts.setMatrixAt(k, M.compose(W, Q, new THREE.Vector3(1, 1, L)));
        if (q.t >= 1) { U.uImp.value[ii++ % NI].set(q.d.x, q.d.y, q.d.z, t); flash.position.copy(q.b).multiplyScalar(1.08); flash.intensity = 26; for (let j = 0; j < 14; j++) { const o = sp[si++ % NS]; o.l = 1; o.p.copy(q.b); o.v.copy(q.d).multiplyScalar(3 + Math.random() * 5).add(new THREE.Vector3((Math.random() - .5) * 8, (Math.random() - .2) * 6, (Math.random() - .5) * 8)); } } } else { heads.setMatrixAt(k, H); bolts.setMatrixAt(k, H); } });
    flash.intensity = damp(flash.intensity, 0, 7, step); sp.forEach((o, k) => { if (o.l > 0) { o.l -= step * 1.3; o.v.y -= 11 * step; o.p.addScaledVector(o.v, step); if (o.p.y < .08) { o.p.y = .08; o.v.y *= -.45; } } sparks.setMatrixAt(k, M.makeScale(...Array(3).fill(Math.max(0, o.l))).setPosition(o.p)); }); bolts.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = sparks.instanceMatrix.needsUpdate = true;

    dies.forEach((d) => { const w = weight('chip' + d.k); d.v = still ? +(w > .5) : damp(d.v, smooth(.35, .85, w), 3.6, dt); d.cap.position.set(-d.v * 1.2, .72 + d.v * 2.5, -d.v * 2.9); d.cap.rotation.set(d.v * 1.12, 0, 0); d.u.p.value = d.v; if (w > .05 && Math.abs(t - drawn) > .045) { d.d.draw(t); d.d.tex.needsUpdate = true; drawn = t; } });
    const open = dies.reduce((a, b) => (b.v > a.v ? b : a)); lamp.position.set(open.x, 2, open.z); lamp.intensity = open.v * 7;
    const sum = B.x * 7 + B.z * 3 + dies.reduce((a, d) => a + d.v, 0); moved = Math.abs(sum - was) > .002; if (moved) was = sum;
    }
  };
}
