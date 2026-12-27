// @ts-nocheck
// How much a device can draw. Tier 2 is everything, 0 is for weak graphics; -1 means there is no graphics chip at all.
// px: most pixels drawn per frame. samples: edge smoothing. glow: resolution of the bloom pass.
export const TIERS = [
  { px: 8e5, dpr: 1.5, samples: 0, glow: .6, tilt: 0, shadow: 1024, aniso: 2 },
  { px: 1.7e6, dpr: 1.75, samples: 2, glow: .75, tilt: 1, shadow: 1024, aniso: 4 },
  { px: 3.7e6, dpr: 2, samples: 4, glow: 1, tilt: 1, shadow: 2048, aniso: 16 }
];
const KEY = 'world-tier';
const MIN_RATIO = .75; // below this the stretched picture looks blurry

// Drawn pixels per CSS pixel. scale is the extra step down taken when frames are slow.
export function pixelRatio(q, scale, w, h, dpr = 1) {
  return Math.max(Math.min(MIN_RATIO, dpr), scale * Math.min(dpr, q.dpr, Math.sqrt(q.px / (w * h))));
}

export function guessTier(gl) {
  const info = gl.getExtension('WEBGL_debug_renderer_info'), chip = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(chip)) return -1;
  const before = recall(); if (before !== null) return before;
  if (navigator.connection?.saveData) return 0;
  const touch = matchMedia('(pointer: coarse)').matches; let tier = 1;
  if (/RTX|GTX 1[06]|Radeon (RX|Pro)|Arc|Apple M\d/i.test(chip) || (/Apple/i.test(chip) && !touch)) tier = 2;
  else if (/Intel.*(UHD|HD Graphics)|Mali-(4|T|G[1-6]\d\b)|Adreno.*\b[2-5]\d\d\b|PowerVR|GeForce (MX|GT )/i.test(chip)) tier = 0;
  if ((navigator.deviceMemory ?? 8) <= 4) tier = Math.min(tier, touch ? 0 : 1);
  return tier;
}
// Remember a measured step down for this visit only: the machine may simply have been busy.
export function recall() { try { const v = sessionStorage.getItem(KEY); return v === null ? null : Math.min(2, Math.max(0, +v || 0)); } catch { return null; } }
export function remember(tier) { try { sessionStorage.setItem(KEY, String(tier)); } catch { /* private mode */ } }
