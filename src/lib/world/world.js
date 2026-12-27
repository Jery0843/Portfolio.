// @ts-nocheck
// One renderer for the whole site. Every page has its own set: its own objects, light, lens and camera moves.
import * as THREE from 'three';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { stage, clamp, lerp } from './stage.js';
import { Y } from './kit.js';

const SETS = {
  home: () => import('./sets/home.js'), about: () => import('./sets/about.js'), projects: () => import('./sets/projects.js'), experience: () => import('./sets/experience.js'),
  education: () => import('./sets/education.js'), skills: () => import('./sets/skills.js'), certificates: () => import('./sets/certificates.js'), contact: () => import('./sets/contact.js')
};
const KEEP = 3; // recently visited sets stay ready, older ones free their memory

export async function createWorld(canvas, { still, board, data, onTired, covered = () => false, onShow = (_name) => {} }) {
  await Promise.race([Promise.all([document.fonts.load('60px Michroma'), document.fonts.load('700 30px "Manrope Variable"')]), new Promise((r) => setTimeout(r, 1500))]);
  let bloom, S; S = stage(canvas, { still, onTired, passes: (c) => { bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), .26, .55, 1.15); const size = bloom.setSize.bind(bloom); bloom.setSize = (w, h) => { const k = S?.q.glow ?? 1; size(Math.round(w * k), Math.round(h * k)); }; c.addPass(bloom); } });
  const { camera, renderer } = S, made = new Map(), gone = new AbortController(); let set = null, current = '', want = '', pending = null, fade = 0, born = 0, dead = false;
  const free = (s) => { s.scene.traverse((o) => { o.geometry?.dispose(); o.dispose?.(); [o.material].flat().forEach((m) => { if (!m) return; for (const v of [...Object.values(m), ...Object.values(m.uniforms ?? {}).map((u) => u?.value)]) if (v?.isTexture) v.dispose(); m.dispose(); }); }); s.scene.environment?.dispose(); };

  // Weak graphics: drop the second varnish layer on materials and the finest texture filtering.
  const lighten = (s) => { const { aniso } = S.q; s.scene.traverse((o) => [o.material].flat().forEach((m) => { if (!m) return; if (S.tier === 0 && m.clearcoat) m.clearcoat = 0; for (const v of [...Object.values(m), ...Object.values(m.uniforms ?? {}).map((u) => u?.value)]) if (v?.isTexture && v.anisotropy > aniso) v.anisotropy = aniso; })); return s; };

  async function go(name) {
    if (!SETS[name]) name = 'home'; if (name === want) { S.measure(); return; }
    want = name; pending = null; if (name === current) { S.hold = false; S.measure(); return; } S.hold = true;
    let next = made.get(name);
    if (!next) { const build = (await SETS[name]()).default; if (dead || want !== name) return; next = lighten(build({ S, still, board, data })); made.set(name, next); await renderer.compileAsync(next.scene, camera); }
    if (!dead && want === name) { pending = next; S.poke(); }
  }
  function swap() {
    set = pending; pending = null; current = want; made.delete(current); made.set(current, set); if (made.size > KEEP) { const [old, s] = made.entries().next().value; made.delete(old); free(s); }
    S.view.scene = set.scene; const l = set.look; renderer.toneMappingExposure = l.exposure ?? 1; camera.fov = l.fov ?? 34; camera.updateProjectionMatrix(); [bloom.strength, bloom.radius, bloom.threshold] = l.bloom ?? [.26, .55, 1.15]; S.film.uVig.value = l.vignette ?? .72;
    S.hold = false; S.measure(); renderer.shadowMap.needsUpdate = true; S.settle(); born = S.clock; canvas.classList.add('ready'); onShow(current);
  }

  const A = new THREE.Vector3(), B = new THREE.Vector3(), A2 = new THREE.Vector3(), B2 = new THREE.Vector3();
  const pose = (name, a, b) => { const p = set.shots[name] ?? Object.values(set.shots)[0]; a.fromArray(p[0]); b.fromArray(p[1]); if (S.aspect < 1) a.sub(b).multiplyScalar(p[2] ?? set.tall ?? 1.5).add(b); };
  const weight = (name) => S.from === S.to ? +(S.from === name) : (S.from === name ? 1 - S.mix : 0) + (S.to === name ? S.mix : 0);
  S.start(() => {
    if (want !== current || fade < 1) S.poke(400);
    // leave, change set, arrive
    const leaving = want !== current; if (leaving && pending && (fade <= 0 || !set)) swap();
    fade = covered() ? +(want === current) : clamp(fade + (want !== current ? -S.dt / .3 : S.dt / .7)); S.film.uFade.value = still ? +(want === current) : fade * fade * (3 - 2 * fade);
    S.film.uBase.value.setStyle(getComputedStyle(canvas).getPropertyValue('--bg').trim() || '#000', THREE.LinearSRGBColorSpace); if (!set) return;
    const e = S.mix, tall = S.aspect < 1, age = still ? 9 : S.clock - born;
    pose(S.from, A, B); pose(S.to, A2, B2); if (set.path) set.path(A, B, A2, B2, e, S); else { A.lerp(A2, e); B.lerp(B2, e); }
    const intro = still ? 0 : Math.pow(1 - clamp(age / 2.4), 4), m = set.move ?? {}; set.intro?.(A, B, intro);
    A.sub(B).applyAxisAngle(Y, S.ptr.x * (m.orbit ?? .16) + Math.sin(S.t * .16) * (m.drift ?? .05) + intro * (m.swing ?? .5)).multiplyScalar(1 + intro * (m.pull ?? .3)).add(B); A.y += S.ptr.y * (m.lift ?? .7); if (m.floor !== undefined) A.y = Math.max(m.floor, A.y);
    camera.position.copy(A); camera.lookAt(B); S.film.uTilt.value = S.q.tilt * (set.look.tilt ?? 0); S.film.uCA.value = .8 + (1 - fade) * 5;
    camera.setViewOffset(S.w, S.h, tall ? 0 : -S.shift * S.w * (set.aside ?? .21), S.h * (tall ? set.raise ?? .13 : set.rise ?? 0), S.w, S.h); camera.updateMatrixWorld();
    set.frame({ t: S.t, dt: S.dt, step: S.step, age, weight, A, B, tall }); if (set.shadows?.()) renderer.shadowMap.needsUpdate = true;
  }, () => made.forEach((s) => s.resize?.()));

  // Clicks and drags on empty space belong to the set; anything readable or usable keeps them.
  const open = (e) => !leavingNow() && !e.target.closest?.('a,button,input,textarea,summary,label,p,h2,h3,li,.solid,header,footer'), leavingNow = () => want !== current; let held = null, down = null;
  const on = (type, fn) => window.addEventListener(type, fn, { passive: true, signal: gone.signal });
  on('pointerdown', (e) => { down = null; if (S.paused && !still || !set || !open(e)) return; down = [e.clientX, e.clientY]; held = e.pointerType === 'touch' ? null : e.clientX; });
  on('pointermove', (e) => { S.over = !!set && !S.paused && open(e); if (held !== null) { set?.drag?.((e.clientX - held) / innerWidth); held = e.clientX; } }); on('pointerup', (e) => { if (down && set && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 9) { S.raw.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); set.tap?.(S.raw); } held = down = null; }); on('pointercancel', () => { held = down = null; });

  // Fetch the other sets once the first one is on screen, so changing page does not wait for the network.
  if (!navigator.connection?.saveData) setTimeout(async () => { for (const load of Object.values(SETS)) if (!dead) await load().catch(() => {}); }, 2500);

  return {
    go: (name) => go(name).catch((error) => { console.warn('Could not build the set for this page.', error); throw error; }),
    pause(v) { S.paused = v || still; S.poke(); }, poke: S.poke,
    stats: () => ({ set: current, ready: !!set && want === current && fade >= 1, fps: Math.round(S.fps), tier: S.tier, from: S.from, to: S.to, mix: +S.mix.toFixed(2), ...set?.info?.() }),
    destroy() { dead = true; gone.abort(); made.forEach(free); S.destroy(); }
  };
}
