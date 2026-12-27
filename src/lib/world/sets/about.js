// @ts-nocheck
// About: a wall of steel pins. It presses out a portrait, then a padlock, skill levels and a name.
import * as THREE from 'three';
import { studio, clamp, damp } from '../stage.js';
import { NOISE, M, V, builder, sheet, extend } from '../kit.js';

export default function ({ S, still, data: { portrait, aboutLevels } }) {
  const scene = new THREE.Scene(), { inst } = builder(scene), BG = new THREE.Color('#0a0807'); scene.background = BG; scene.fog = new THREE.FogExp2(BG, .012);
  scene.environment = studio(S.renderer, [[-12, 6, 4, 5, 16, '#fff3e0', 5], [8, 10, 6, 14, 3, '#ffffff', 3], [12, -4, 5, 3, 10, '#ffb98a', 2]], '#0b0908'); scene.environmentIntensity = .55;
  const key = new THREE.DirectionalLight('#fff1dc', 3.4); key.position.set(-11, 7, 7); const rim = new THREE.DirectionalLight('#ff9d6b', 1.1); rim.position.set(12, -3, 4); scene.add(key, rim);

  /* ---------- what the wall can show: brightness becomes height ---------- */
  const small = innerWidth < 900, C = small ? 112 : 216, R = 104, step = .13, fine = 1.75 /* pins per drawing unit: enough for a readable face */, W = C * fine, H = R * fine, photo = new Image(); photo.src = portrait;
  const blank = (x) => { x.fillStyle = '#000'; x.fillRect(0, 0, C, R); x.fillStyle = x.strokeStyle = '#fff'; }, cx = C / 2;
  const plates = {
    face: (x) => { blank(x); if (!photo.naturalWidth) return; x.filter = 'contrast(.95) brightness(1.6)'; const w = 92 * photo.naturalWidth / photo.naturalHeight; x.drawImage(photo, cx - w / 2, 5, w, 92); x.filter = 'none'; x.fillStyle = '#fff'; for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const X = cx + sx * 40, Y = 50 + sy * 43; x.fillRect(Math.min(X, X - sx * 13), Y - 1, 13, 2); x.fillRect(X - 1, Math.min(Y, Y - sy * 13), 2, 13); } },
    lock: (x) => { blank(x); x.lineWidth = 9; x.beginPath(); x.arc(cx, 40, 17, Math.PI, 0); x.lineTo(cx + 17, 52); x.moveTo(cx - 17, 40); x.lineTo(cx - 17, 52); x.stroke(); x.beginPath(); x.roundRect(cx - 29, 50, 58, 42, 5); x.fill(); x.fillStyle = '#000'; x.beginPath(); x.arc(cx, 67, 6, 0, 7); x.fill(); x.fillRect(cx - 2.5, 68, 5, 14); },
    storm: (x) => { blank(x); for (let i = 7; i >= 0; i--) { x.globalAlpha = i % 2 ? .1 : .42; x.beginPath(); x.arc(cx, 52, 8 + i * 13, 0, 7); x.fill(); } x.globalAlpha = 1; },
    bars: (x) => { blank(x); aboutLevels.forEach((v, i) => { const w = 92 * ((v - 60) / 40); x.globalAlpha = .55 + i % 2 * .25; x.fillRect(cx - 46, 9 + i * 11, w, 7); x.globalAlpha = .1; x.fillRect(cx - 46, 9 + i * 11, 92, 7); }); x.globalAlpha = 1; },
    name: (x) => { blank(x); x.font = `${small ? 19 : 17}px Michroma`; x.textAlign = 'center'; x.fillText('0xJerry', cx, 61); }
  };
  const T = Object.fromEntries(Object.entries(plates).map(([k, p]) => { const t = sheet(W, H, (x) => { x.setTransform(fine, 0, 0, fine, 0, 0); p(x); }); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return [k, t]; }));
  let loaded = 0; photo.decode().then(() => { T.face.redraw(); loaded = 1; }).catch(() => { loaded = 1; });

  const pins = []; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) pins.push([(i - (W - 1) / 2) * step / fine, (j - (H - 1) / 2) * step / fine, (i + .5) / W, (j + .5) / H]);
  const geo = new THREE.CylinderGeometry(.056 / fine, .056 / fine, 1, S.tier ? 7 : 5).rotateX(Math.PI / 2).translate(0, 0, .5); geo.setIndex([...geo.index.array].slice(0, geo.groups[2].start)); geo.clearGroups(); /* nobody sees the back ends */ geo.setAttribute('aU', new THREE.InstancedBufferAttribute(new Float32Array(pins.flatMap((p) => [p[2], p[3]])), 2));
  const U = { uT: { value: 0 }, uA: { value: T.face }, uB: { value: T.face }, uMix: { value: 0 }, uFly: { value: 0 }, uBorn: { value: 0 }, uScan: { value: 0 }, uHand: { value: new THREE.Vector3(99, 0, 0) } };
  const mat = extend(new THREE.MeshStandardMaterial({ color: '#fff', metalness: .55, roughness: .34 }), U, {
    vHead: `attribute vec2 aU;uniform sampler2D uA,uB;uniform float uT,uMix,uFly,uBorn,uScan;uniform vec3 uHand;varying float vL,vH,vS;${NOISE}float lum(sampler2D m){return pow(clamp((dot(texture2D(m,aU).rgb,vec3(.35,.5,.15))-.01)/.72,0.,1.),.6);}`,
    vBody: `vec2 o=instanceMatrix[3].xy;float rr=h2(aU*91.),wave=clamp(uMix*1.9-aU.x*.55-rr*.35,0.,1.);wave=wave*wave*(3.-2.*wave);float l=mix(lum(uA),lum(uB),wave);float b=smoothstep(0.,1.,uBorn*2.2-length(o)*.09-rr*.3);l*=b;
      float hand=exp(-dot(o-uHand.xy,o-uHand.xy)*.55)*uHand.z;float h=.12+l*1.0+.05*sin(o.x*1.3+uT)*sin(o.y*1.1-uT*.8);h=mix(h,.06,hand*.92);vH=position.z;float beam=(.5+.5*cos(uT*.75))*11.6-5.6;vS=(exp(-sq((o.y-beam)*5.5))+.16*exp(-abs(o.y-beam)*1.4))*step(abs(o.x),5.5)*uScan;h+=vS*.35;vL=l*(1.-hand*.35);transformed.z*=h;
      float loose=sin(wave*3.14159)*.55+uFly;vec3 rnd=vec3(h1(rr*7.+aU.x),h1(rr*13.+aU.y),rr)-.5;transformed+=loose*rnd*vec3(5.,4.,11.)*(.75+.25*sin(uT*.5+rr*40.))+vec3(0.,0.,(1.-b)*rr*9.);transformed.z+=uFly*1.5;`,
    fHead: 'varying float vL,vH,vS;', fColor: 'diffuseColor.rgb=mix(vec3(.035,.03,.027),vec3(1.,.9,.76),vL)*mix(.1,1.,smoothstep(.35,1.,vH));', fGlow: 'totalEmissiveRadiance+=vec3(1.,.82,.62)*vL*vL*.3*smoothstep(.9,1.,vH)+vec3(3.2,.16,.1)*vS*(.25+vL)*smoothstep(.3,1.,vH);'
  });
  inst(geo, mat, pins, (p) => M.makeTranslation(p[0], p[1], 0), false);

  const show = { portrait: 'face', close: 'face', lock: 'lock', storm: 'storm', bars: 'bars', name: 'name', again: 'face' };
  const ray = new THREE.Raycaster(), wall = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1), hit = new THREE.Vector3();
  return { scene, tall: 1.12, raise: .17, aside: .22, look: { fov: 36, exposure: 1.15, bloom: [.16, .5, 1.2], vignette: .6 }, move: { orbit: .34, drift: .1, lift: 2.2, swing: .7, pull: .25 },
    shots: { portrait: [[2, 0, 21], [0, 0, 0]], close: [[-6, -1, 17], [0, .4, 0]], lock: [[6.5, 1.5, 17.5], [0, -.4, 0]], storm: [[0, 0, 19], [0, 0, 0]], bars: [[-5, 2.5, 18.5], [0, 0, 0]], name: [[5, -2, 18], [0, 0, 0]], again: [[0, 0, 24], [0, -1.2, 0]] },
    frame({ t, dt, weight }) {
      U.uT.value = t; U.uA.value = T[show[S.from] ?? 'face']; U.uB.value = T[show[S.to] ?? 'face']; U.uMix.value = U.uA.value === U.uB.value ? 0 : S.mix; U.uFly.value = weight('storm') * .5; U.uScan.value = weight('portrait') + weight('close') + weight('again'); if (loaded) U.uBorn.value = still ? 2 : clamp(U.uBorn.value + dt * .55);
      ray.setFromCamera(S.ptr, S.camera); const on = S.touched && ray.ray.intersectPlane(wall, hit); if (on) { U.uHand.value.x = hit.x; U.uHand.value.y = hit.y; } U.uHand.value.z = damp(U.uHand.value.z, on ? 1 : 0, 5, dt);
    }
  };
}
