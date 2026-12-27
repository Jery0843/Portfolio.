// @ts-nocheck
// Small helpers every set uses.
import * as THREE from 'three';

export const NOISE = 'float sq(float x){return x*x;}float h1(float n){return fract(sin(n)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}';
export const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), W = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
export const seeded = (seed = 7) => (a = 1, b) => { seed = (seed * 16807) % 2147483647; const v = seed / 2147483647; return b === undefined ? v * a : a + v * (b - a); };

export function builder(scene) {
  return {
    add(geo, mat, x = 0, y = 0, z = 0, parent = scene) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; },
    inst(geo, mat, list, place, cast = true, parent = scene) { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((e, i) => { place(e, i); m.setMatrixAt(i, M); }); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m; }
  };
}
export function sheet(w, h, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); paint(x, w, h);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.redraw = () => { paint(x, w, h); t.needsUpdate = true; }; return t;
}
/** Write text wrapped to a width, shrinking until it fits; returns the height used. */
export function wrapText(x, text, left, top, width, height, size, font, align = 'left') {
  let lines;
  for (; size > 8; size -= 1) { x.font = font(size); lines = ['']; for (const word of text.split(' ')) { const next = (lines.at(-1) + ' ' + word).trim(); if (x.measureText(next).width > width && lines.at(-1)) lines.push(word); else lines[lines.length - 1] = next; } if (lines.length * size * 1.22 <= height && lines.every((l) => x.measureText(l).width <= width)) break; }
  x.textAlign = align; x.textBaseline = 'top'; const y0 = align === 'center' ? top + (height - lines.length * size * 1.22) / 2 : top;
  lines.forEach((l, i) => x.fillText(l, align === 'center' ? left + width / 2 : left, y0 + i * size * 1.22)); return lines.length * size * 1.22;
}
/** Add GLSL to a built-in material without losing its lighting. */
export function extend(mat, uniforms, { vHead = '', vBody = '', fHead = '', fColor = '', fGlow = '' }) {
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + vHead).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vBody);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + fHead).replace('#include <color_fragment>', '#include <color_fragment>\n' + fColor).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + fGlow); };
  mat.customProgramCacheKey = () => vHead + vBody + fHead + fColor + fGlow; return mat;
}
