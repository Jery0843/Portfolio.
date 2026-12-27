// @ts-nocheck
// Education: a climb. Five beacons lead up a contour-lined mountain at night, from school to the summit.
import * as THREE from 'three';
import { clamp, damp, lerp, smooth } from '../stage.js';
import { NOISE, M, Q, V, W, Y, seeded, builder } from '../kit.js';

// Symbols over the beacons, summit first: shield, padlock, prompt, key, binary.
const N = 21, SIGNS = [
  (x) => { x.beginPath(); x.moveTo(10.5, 2); x.lineTo(18, 5); x.lineTo(18, 10); x.quadraticCurveTo(17, 16, 10.5, 19.5); x.quadraticCurveTo(4, 16, 3, 10); x.lineTo(3, 5); x.closePath(); x.fill(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 2; x.beginPath(); x.moveTo(7, 10); x.lineTo(10, 13.4); x.lineTo(15, 7); x.stroke(); },
  (x) => { x.lineWidth = 2; x.beginPath(); x.arc(10.5, 7, 4.5, Math.PI, 0); x.lineTo(15, 10); x.moveTo(6, 7); x.lineTo(6, 10); x.stroke(); x.fillRect(3, 9, 15, 10); x.globalCompositeOperation = 'destination-out'; x.fillRect(9, 12, 3, 2); x.fillRect(10, 14, 1, 3); },
  (x) => { x.lineWidth = 2.2; x.beginPath(); x.moveTo(3, 5); x.lineTo(8.6, 10.5); x.lineTo(3, 16); x.stroke(); x.fillRect(10, 15, 8, 2); },
  (x) => { x.lineWidth = 2; x.beginPath(); x.arc(6, 10.5, 3.6, 0, 7); x.stroke(); x.fillRect(9, 9, 11, 2); x.fillRect(17, 11, 2, 4); x.fillRect(13, 11, 2, 3); },
  (x) => { x.fillRect(2, 4, 7, 13); x.fillRect(14, 4, 2, 13); x.fillRect(12, 6, 2, 2); x.fillRect(12, 15, 6, 2); x.globalCompositeOperation = 'destination-out'; x.fillRect(4, 6, 3, 9); }
];

export default function ({ S, still }) {
  const scene = new THREE.Scene(), { add } = builder(scene), rnd = seeded(41), BG = new THREE.Color('#020d12'); scene.background = BG;
  const U = { uT: { value: 0 }, uBG: { value: BG }, uTop: { value: new THREE.Vector3() }, uHere: { value: new THREE.Vector3() }, uHand: { value: new THREE.Vector3(999, 0, 0) } };

  /* ---------- the mountain ---------- */
  const TRAIL = [[-19, -22, 21], [-8, -9, 14.5], [3, 1, 9.4], [15, 10, 5.4], [27, 21, 2.4]]; // summit first
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
  const ridged = (x, y) => { let s = 0, amp = .55; for (let o = 0; o < 5; o++) { s += (1 - Math.abs(noise(x, y) * 2 - 1)) ** 1.6 * amp; x = x * 2.03 + 7.1; y = y * 2.03 - 3.7; amp *= .48; } return s; };
  const height = (x, z) => { let near = 1e9, h = 0; for (let k = 0; k < 4; k++) { const [ax, az, ah] = TRAIL[k], [bx, bz, bh] = TRAIL[k + 1], dx = bx - ax, dz = bz - az, u = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)), d = Math.hypot(x - ax - dx * u, z - az - dz * u); if (d < near) { near = d; h = lerp(ah, bh, u); } }
    const r = ridged(x * .075, z * .075), far = smooth(26, 62, Math.hypot(x, z)); return h * (Math.exp(-near * .155) * .8 + Math.exp(-near * near * .11) * .2) + r * (1.4 + h * .3 + far * 9) * smooth(.4, 9, near) + noise(x * .5, z * .5) * .22 - 1; };
  const seg = innerWidth < 900 ? 180 : [180, 250, 320][S.tier], land = new THREE.PlaneGeometry(190, 190, seg, seg).rotateX(-Math.PI / 2), pos = land.attributes.position; for (let i = 0; i < pos.count; i++) pos.setY(i, height(pos.getX(i), pos.getZ(i))); land.computeVertexNormals();
  scene.add(new THREE.Mesh(land, new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 w,n;void main(){w=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 w,n;uniform float uT;uniform vec3 uBG,uTop,uHere,uHand;${NOISE}
      float iso(float v,float px){float f=abs(fract(v-.5)-.5),a=fwidth(v);return smoothstep(a*(px+1.),a*px,f)*smoothstep(.9,.25,a);}
      void main(){vec3 N=normalize(n);float moon=max(0.,dot(N,normalize(vec3(-.75,.45,-.35)))),side=max(0.,dot(N,normalize(vec3(.6,.35,.7))));
        vec3 c=vec3(.0012,.005,.007)+vec3(.022,.085,.105)*pow(moon,1.8)+vec3(.002,.009,.012)*side;float hi=smoothstep(1.,20.,w.y);
        float fine=iso(w.y*1.6,.05),bold=iso(w.y*.32,.4);vec3 ink=mix(vec3(.015,.34,.42),vec3(.42,1.25,1.2),hi);c+=ink*(fine*.26+bold*1.);
        float grid=max(iso(w.x*.25,.1),iso(w.z*.25,.1));c+=vec3(.03,.2,.23)*grid*.13;
        float d=distance(w.xz,uTop.xz),r=mod(uT*9.,95.);float wave=exp(-sq((d-r)*.9))+.32*exp(-max(0.,r-d)*.16)*step(d,r);c+=vec3(.1,.95,.95)*wave*(.025+fine*.9+bold*1.8+grid*.3)*smoothstep(95.,30.,r);
        float lamp=exp(-dot(w.xz-uHere.xz,w.xz-uHere.xz)*.045)*uHere.y;c+=vec3(.42,.95,.85)*lamp*(.02+side*.1+fine*.3);c+=vec3(.5,1.,.9)*exp(-dot(w.xz-uHand.xz,w.xz-uHand.xz)*.09)*(fine+bold)*.8;
        float z=length(cameraPosition-w);c=mix(uBG+vec3(.002,.016,.022),c,exp(-z*z*.00016));gl_FragColor=vec4(c,1.);}` })));

  /* ---------- sky ---------- */
  const sky = new THREE.Mesh(new THREE.SphereGeometry(170, 48, 24), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform float uT;uniform vec3 uBG;${NOISE}void main(){float h=max(d.y,0.);vec3 c=mix(vec3(.006,.055,.072),uBG*.3,smoothstep(0.,.34,h));float m=acos(clamp(dot(d,normalize(vec3(-.5,.33,-.8))),-1.,1.));c+=vec3(.25,.75,.8)*(exp(-m*m*9.)*.2+exp(-m*4.)*.1);vec2 g=vec2(atan(d.z,d.x)*60.,d.y*110.),i=floor(g),f=fract(g)-.5;float s=step(.965,h2(i));c+=s*vec3(.8,1.,1.)*smoothstep(.13,.0,length(f))*(.55+.45*sin(uT*2.+h2(i+3.)*40.))*smoothstep(.04,.3,h)*1.3;gl_FragColor=vec4(c,1.);}` })); scene.add(sky);

  /* ---------- the route and its beacons ---------- */
  const stops = TRAIL.map(([x, z]) => new THREE.Vector3(x, height(x, z), z)), walk = []; for (let k = 4; k > 0; k--) for (let i = 0; i < 26; i++) { const u = i / 26, a = stops[k], b = stops[k - 1], wob = Math.sin(u * Math.PI) * Math.sin(u * 9 + k) * .7, x = lerp(a.x, b.x, u) + wob, z = lerp(a.z, b.z, u) - wob; walk.push(new THREE.Vector3(x, height(x, z) + .14, z)); } walk.push(stops[0].clone());
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(walk), 420, .085, 8), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying float u;void main(){u=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float u;uniform float uT;void main(){float p=fract(u*5.-uT*.35);gl_FragColor=vec4(mix(vec3(.08,.42,.42),vec3(2.2,2.6,2.2),smoothstep(.75,1.,p)),1.);}' }));
  U.uTop.value.copy(stops[0]);
  const beam = new THREE.CylinderGeometry(.5, .5, 26, 24, 1, true).translate(0, 13, 0), ring = new THREE.TorusGeometry(1, .03, 8, 64).rotateX(Math.PI / 2), cube = new THREE.BoxGeometry(.17, .17, .17), SIZE = .205;
  const beacons = stops.map((p, k) => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.fillStyle = x.strokeStyle = '#fff'; SIGNS[k](x); const px = x.getImageData(0, 0, N, N).data, cells = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (px[(j * N + i) * 4 + 3] > 115) cells.push({ x: (i - 10) * SIZE, y: (10 - j) * SIZE, r: [rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)], d: rnd(.45) });
    const mat = new THREE.MeshBasicMaterial(), sign = new THREE.InstancedMesh(cube, mat, cells.length); sign.frustumCulled = false; sign.position.copy(p).y += 5.1; scene.add(sign);
    const bu = { ...U, uOn: { value: 0 } }, light = new THREE.Mesh(beam, new THREE.ShaderMaterial({ uniforms: bu, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 u;varying float f;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec2 u;varying float f;uniform float uT,uOn;void main(){float a=pow(clamp(f,0.,1.),2.2)*pow(clamp(1.-u.y,0.,1.),2.4)*(.8+.2*sin(u.y*90.-uT*6.));gl_FragColor=vec4(vec3(.35,1.,.92)*a*(.07+uOn*.17),1.);}' })); light.position.copy(p); scene.add(light);
    const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.copy(p).y += .3; scene.add(m); return m; }); return { p, k, cells, sign, mat, bu, rings, v: 0 }; });

  // keep every camera above the ground it stands on
  const stand = (x, y, z) => [x, Math.max(y, height(x, z) + 2.6), z], shots = { mountain: [stand(30, 15, 50), [4, 13.2, -4], 1.25] }; stops.forEach((p, k) => { const s = k % 2 ? -1 : 1; shots['camp' + k] = [stand(p.x + 8.5 * s, p.y + 5.2, p.z + 15.5), [p.x, p.y + 3.5, p.z], 1.3]; });
  const ray = new THREE.Raycaster(), flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), -6), hit = new THREE.Vector3();
  return { scene, shots, raise: .2, rise: .13, look: { fov: 40, exposure: 1.12, bloom: [.24, .55, 1.05], vignette: .6 }, move: { orbit: .22, drift: .05, lift: 1.4, swing: .5, pull: .35 },
    path(A, B, A2, B2, e) { const hop = A.distanceTo(A2); A.lerp(A2, e); B.lerp(B2, e); A.y += Math.sin(e * Math.PI) * hop * .13; },
    frame({ t, dt, weight, A, B, tall }) { U.uT.value = t; const far = weight('mountain'); let best = 0; ray.setFromCamera(S.ptr, S.camera); if (S.touched && ray.ray.intersectPlane(flat, hit)) U.uHand.value.copy(hit);
      beacons.forEach((b) => { const w = weight('camp' + b.k); b.v = still ? Math.max(w, far) : damp(b.v, Math.max(smooth(.3, .9, w), far), 3.2, dt); if (w > best) { best = w; U.uHere.value.set(b.p.x, w, b.p.z); } b.bu.uOn.value = Math.max(w, far * .75); const glow = .2 + b.v * .5; b.mat.color.setRGB(glow * .5, glow * 1.55, glow * 1.4);
        b.sign.rotation.y = Math.atan2(S.camera.position.x - b.p.x, S.camera.position.z - b.p.z) + Math.sin(t * .5 + b.k) * .22; const size = lerp(1, 1.25, far);
        b.cells.forEach((c, i) => { const f = 1 - smooth(c.d, c.d + .5, b.v), s = 1 - f * .75; b.sign.setMatrixAt(i, M.compose(V.set(c.x * size + c.r[0] * f * 5, c.y * size + c.r[1] * f * 4 + Math.sin(t * 1.2) * .08, c.r[2] * f * 5), Q.setFromAxisAngle(Y, f * 4 * c.r[1]), W.setScalar(s * size))); }); b.sign.instanceMatrix.needsUpdate = true;
        b.rings.forEach((r, i) => { const q = (t * .32 + i / 3) % 1; r.scale.setScalar(.6 + q * 3.6); r.material.color.setRGB(.2, .8, .75).multiplyScalar((1 - q) ** 2 * (.25 + b.bu.uOn.value * .8)); }); });
      if (!best) U.uHere.value.y = 0; }
  };
}
