// @ts-nocheck
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { TIERS, guessTier, pixelRatio, remember } from './quality.js';

// The "lens": edge fringing, optional macro focus falloff, vignette, grain and a fade from black.
// One bad (NaN) pixel would be smeared over the whole frame by bloom, so drop them first.
const GUARD = { uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec2 v;uniform sampler2D tDiffuse;float ok(float x){return x>=0.&&x<1e4?min(x,40.):0.;}void main(){vec3 c=texture2D(tDiffuse,v).rgb;gl_FragColor=vec4(ok(c.r),ok(c.g),ok(c.b),1.);}' };
const FILM = { uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uAsp: { value: 1 }, uFade: { value: 1 }, uVig: { value: .72 }, uBase: { value: new THREE.Color(0, 0, 0) }, uCA: { value: 1 }, uTilt: { value: 0 }, uFocus: { value: .5 }, uGlitch: { value: 0 } },
  vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 v;uniform sampler2D tDiffuse;uniform float uT,uAsp,uFade,uVig,uCA,uTilt,uFocus,uGlitch;uniform vec3 uBase;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    vec3 S(vec2 u,vec2 o){return vec3(texture2D(tDiffuse,u+o).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-o).b);}
    void main(){vec2 u=v,c=v-.5;float band=step(.82,h(vec2(floor(v.y*34.),floor(uT*22.))));u.x+=band*(h(vec2(floor(v.y*34.),floor(uT*30.)))-.5)*.07*uGlitch;
      float r=dot(c,c);vec2 o=c*r*.012*uCA+vec2(.012*uGlitch*band,0.);vec3 col;
      float b=uTilt*smoothstep(.1,.58,abs(v.y-uFocus));
      if(b>.0004){col=vec3(0.);float n=h(v*913.)*6.283;for(int i=0;i<18;i++){float a=float(i)*2.39996+n*.25,q=sqrt((float(i)+.5)/18.)*b;col+=texture2D(tDiffuse,u+vec2(cos(a)/uAsp,sin(a))*q).rgb;}col/=18.;}else col=S(u,o);
      col*=1.-smoothstep(.12,.62,r)*uVig;col+=(h(v*vec2(1901.,1063.)+fract(uT)*91.)-.5)*.038;gl_FragColor=vec4(mix(uBase,max(col,0.),uFade),1.);}` };

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
// Studio made of soft light panels, so reflections are designed rather than borrowed.
export function studio(renderer, panels, base = '#101010') {
  const s = new THREE.Scene(); s.background = new THREE.Color(base);
  for (const [x, y, z, w, h, color, power] of panels) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  }
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, .035).texture; g.dispose();
  return t;
}


export function stage(canvas, { still, passes, onTired = () => {} }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  let tier = guessTier(renderer.getContext()); if (tier < 0) { renderer.dispose(); throw new Error('No graphics chip available'); }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false; // sets say when their shadows change
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 400), view = { scene: new THREE.Scene() };
  // Only the scene itself needs edge smoothing, so it gets its own target and the effects run on plain ones.
  const shot = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: TIERS[tier].samples }), composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, depthBuffer: false }));
  const guard = new ShaderPass(GUARD, 'none'); guard.uniforms.tDiffuse.value = shot.texture; composer.addPass(guard); passes(composer); composer.addPass(new OutputPass());
  const film = new ShaderPass(FILM); composer.addPass(film);

  // t is world time (stops when paused); clock and dt always run, because the camera follows the visitor.
  const S = { film: film.uniforms, renderer, view, camera, hold: false, t: still ? 8 : 0, step: 0, dt: 0, clock: 0, paused: still, aspect: 1, w: 1, h: 1, ptr: new THREE.Vector2(), raw: new THREE.Vector2(), touched: false, fps: 0, tier, get q() { return TIERS[tier]; }, from: '', to: '', mix: 0, shift: 0 };
  const off = new AbortController(), listen = (el, type, fn) => el.addEventListener(type, fn, { passive: true, signal: off.signal });
  let scale = 1, marks = [], raf = 0, last = 0, prev = 0, n = 0, acc = 0, slow = 0, odd = false, fast = false, hz = 60, awake = 0, calmUntil = 0, stale = false, frame = () => {}, onSize = () => {};

  // Every element with data-shot names the camera position it wants. The move happens while it scrolls into view.
  const measure = () => { marks = [...document.querySelectorAll('[data-shot]')].map((e) => ({ shot: e.dataset.shot, side: e.dataset.side === 'left' ? 1 : e.dataset.side === 'right' ? -1 : 0, top: e.getBoundingClientRect().top + scrollY })); };
  function where() {
    if (S.hold || !marks.length) return; let i = 0; const y = scrollY, vh = innerHeight;
    while (i < marks.length - 1 && y >= marks[i + 1].top - vh * .15) i++;
    const a = marks[i], b = marks[i + 1] ?? a, m = b === a ? 0 : clamp((y - (b.top - vh * .95)) / (vh * .8));
    S.from = a.shot; S.to = b.shot; S.mix = THREE.MathUtils.smootherstep(m, 0, 1); S.shift = lerp(a.side, b.side, S.mix);
  }
  function resize() {
    S.w = canvas.clientWidth; S.h = canvas.clientHeight; if (!S.w || !S.h) return; S.aspect = camera.aspect = S.w / S.h;
    const dpr = pixelRatio(TIERS[tier], scale, S.w, S.h, devicePixelRatio || 1);
    renderer.setPixelRatio(dpr); renderer.setSize(S.w, S.h, false); shot.setSize(canvas.width, canvas.height); composer.setPixelRatio(dpr); composer.setSize(S.w, S.h); camera.updateProjectionMatrix(); measure(); onSize();
  }
  // Ask for less when the machine cannot keep up: first simpler effects, then fewer pixels, then no ambient motion.
  function ease() {
    if (tier > 0) { S.tier = --tier; remember(tier); shot.samples = TIERS[tier].samples; shot.dispose(); } else if (scale > .66) scale *= .82; else if (S.fps < 22) onTired();
    stale = true; calmUntil = last + 1200;
  }
  function watch(now) {
    const gap = (now - prev) / 1000; prev = now; if (gap > 2 || now < calmUntil) { n = acc = 0; return; }
    acc += gap; n++; if (acc < 1) return; S.fps = hz = n / acc; n = acc = 0; if (S.paused) return;
    slow = S.fps < 46 ? slow + 1 : 0; if (slow > 1) { slow = 0; ease(); }
  }
  function tick(now) {
    raf = requestAnimationFrame(tick); watch(now);
    if (S.paused && now > awake && !stale) { last = now; return; } // nothing moves, so draw nothing
    fast = fast ? hz > 70 : hz > 100; if (fast && (odd = !odd)) return; // very fast screens gain nothing from every single frame
    const real = (now - last) / 1000; last = now; S.dt = Math.min(real, .05); S.clock += S.dt; S.step = S.paused ? 0 : S.dt; S.t += S.step;
    S.ptr.x = damp(S.ptr.x, S.raw.x, 6, S.dt); S.ptr.y = damp(S.ptr.y, S.raw.y, 6, S.dt); where();
    if (stale) { stale = false; resize(); } // resizing clears the canvas, so only do it right before drawing
    film.uniforms.uT.value = S.t; film.uniforms.uAsp.value = S.aspect; frame(); renderer.setRenderTarget(shot); renderer.render(view.scene, camera); composer.render();
  }
  const poke = (ms = 1600) => { awake = Math.max(awake, performance.now() + ms); };
  const move = (e) => { poke(); S.raw.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); if (e.pointerType !== 'touch') S.touched = true; };
  const ro = new ResizeObserver(measure);
  const wake = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = prev = performance.now(); n = acc = 0; poke(); raf = requestAnimationFrame(tick); } };
  return Object.assign(S, {
    listen, measure, poke, settle() { calmUntil = performance.now() + 2500; poke(3000); },
    start(onFrame, onResize) { frame = onFrame; onSize = onResize; listen(window, 'resize', () => { stale = true; }); listen(window, 'scroll', () => poke()); listen(window, 'pointermove', still ? () => {} : move); listen(document, 'visibilitychange', wake); ro.observe(document.body); resize(); wake(); },
    destroy() { cancelAnimationFrame(raf); off.abort(); ro.disconnect(); shot.dispose(); composer.dispose(); renderer.dispose(); }
  });
}
