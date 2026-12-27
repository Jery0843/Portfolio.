// @ts-nocheck
// Live displays, one per project. Each animates what that project actually does.
const W = 1184, H = 666, TAU = Math.PI * 2;
const rnd = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const ice = '#cfeaff', dim = '#4d7391', hot = '#ff4a2a';
const line = (x, a, b, c, d, col, w = 2) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); };
const disc = (x, a, b, r, col) => { x.fillStyle = col; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); };

const art = {
  // JTorrent: peers send pieces to the cloud, which checks each one and fills in the file
  JTorrent: (x, t) => { const cx = 822, cy = 196, n = 9, p = (t * .11) % 1.12, peer = (i) => { const a = Math.PI * (1.08 + i / (n - 1) * .84) + (i % 2 ? .04 : -.04); return [cx + Math.cos(a) * 300, 262 + Math.sin(a) * 214]; };
    for (let i = 0; i < n; i++) { const [a, b] = peer(i); line(x, a, b, cx, cy + 40, '#2c4a62', 2); for (let k = 0; k < 2; k++) { const u = (t * (.35 + rnd(i) * .3) + rnd(i + k * 20)) % 1; x.fillStyle = k && rnd(i + Math.floor(t * .5)) > .8 ? hot : ice; x.fillRect(a + (cx - a) * u - 6, b + (cy + 40 - b) * u - 6, 12, 12); } disc(x, a, b, 13, '#0a141d'); x.strokeStyle = '#79b9e6'; x.lineWidth = 3; x.stroke(); }
    x.fillStyle = '#0d2233'; x.strokeStyle = ice; x.lineWidth = 5; x.beginPath(); x.arc(cx - 52, cy + 52, 34, Math.PI * .5, Math.PI * 1.4); x.arc(cx - 6, cy + 22, 46, Math.PI * 1.1, Math.PI * 1.85); x.arc(cx + 56, cy + 48, 38, Math.PI * 1.45, Math.PI * .5); x.closePath(); x.fill(); x.stroke(); line(x, cx, cy + 14, cx, cy + 62, '#fff', 7); line(x, cx - 17, cy + 46, cx, cy + 64, '#fff', 7); line(x, cx + 17, cy + 46, cx, cy + 64, '#fff', 7);
    for (let j = 0; j < 6; j++) for (let i = 0; i < 17; i++) { const r = rnd(i * 13 + j * 7), on = p > r * .92, now = on && p < r * .92 + .03; x.fillStyle = now ? (r > .9 ? hot : '#fff') : on ? `rgba(150,214,255,${.45 + rnd(i + j * 9) * .5})` : '#12283a'; x.fillRect(516 + i * 36, 372 + j * 36, 31, 31); } },
  // TorForge: a circuit hopping between relays, wrapped in three layers
  'TorForge': (x, t) => { const cx = 800, cy = 320, R = [92, 172, 252]; R.forEach((r, k) => { x.strokeStyle = ['#2c4a62', '#365a76', '#416b8b'][k]; x.lineWidth = 2; x.setLineDash([14, 9]); x.lineDashOffset = t * (k % 2 ? 24 : -24); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke(); }); x.setLineDash([]);
    const era = Math.floor(t / 3), p = (t / 3) % 1, node = R.map((r, k) => { const a = rnd(era * 3 + k) * 2.2 - 1.1 + (k === 1 ? 1.6 : 0) + Math.PI * (k === 0 ? 1 : 0); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }), path = [[540, cy], node[2], node[1], node[0], [cx, cy]];
    for (let k = 0; k < 3; k++) for (let i = 0; i < 9 + k * 4; i++) { const a = i / (9 + k * 4) * TAU + k; disc(x, cx + Math.cos(a) * R[k], cy + Math.sin(a) * R[k], 5, dim); }
    path.slice(1).forEach((q, i) => { const a = path[i], f = Math.min(1, Math.max(0, p * 6 - i)); if (f) line(x, a[0], a[1], a[0] + (q[0] - a[0]) * f, a[1] + (q[1] - a[1]) * f, ice, 5); if (f >= 1) disc(x, q[0], q[1], 12, i === 3 ? hot : '#fff'); }); disc(x, 540, cy, 10, '#fff'); },
  // SecureHive: cells sealing one by one
  'SecureHive': (x, t) => { const r = 48, p = (t * .16) % 1.25; for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { const cx = 500 + i * r * 1.77 + (j % 2) * r * .885, cy = 66 + j * r * 1.53, d = Math.hypot(cx - 830, cy - 300) / 480, on = p > d + rnd(i * 9 + j) * .12; x.beginPath(); for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + Math.PI / 6; x[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r * .9, cy + Math.sin(a) * r * .9); } x.closePath(); x.fillStyle = on ? `rgba(150,214,255,${.25 + rnd(i + j * 11) * .6})` : '#0a141d'; x.fill(); x.strokeStyle = on ? ice : '#2c4a62'; x.lineWidth = 2; x.stroke(); if (!on) { x.fillStyle = dim; x.font = '500 18px ui-monospace,Consolas,monospace'; x.fillText(Math.floor(rnd(i * 7 + j + Math.floor(t * 8)) * 256).toString(16).padStart(2, '0'), cx - 11, cy + 6); } } },
  // Notepad: a page of text turning into ciphertext behind a sweep
  'Kali Secure Notepad': (x, t) => { const text = 'Encrypted notes with integrity verification and security monitoring. '.repeat(9), g = '0123456789abcdef', s = ((t * .22) % 1.3) * 11; x.font = '500 25px ui-monospace,Consolas,monospace'; for (let j = 0; j < 12; j++) for (let i = 0; i < 44; i++) { const c = text[j * 44 + i], q = j + rnd(i + j * 50) * 1.2 < s; x.fillStyle = q ? (rnd(i * 3 + j) > .9 ? '#fff' : '#79b9e6') : '#3f5f78'; x.fillText(q && c !== ' ' ? g[Math.floor(rnd(i * 5 + j * 91 + Math.floor(t * 5 * rnd(i + j))) * 16)] : c, 500 + i * 14.6, 78 + j * 42); } line(x, 490, 48 + s * 42, 1150, 48 + s * 42, hot, 3); },
  // Predictor: two groups and the boundary the model learns between them
  'Patient No-Show Predictor': (x, t) => { for (let i = 0; i < 190; i++) { const k = i % 3 === 0, a = rnd(i) * TAU, r = Math.sqrt(-Math.log(rnd(i + 500) + .001)) * 74, px = (k ? 990 : 690) + Math.cos(a) * r * 1.15 + Math.sin(t + i) * 3, py = (k ? 190 : 340) + Math.sin(a) * r * .95; disc(x, px, py, k ? 8 : 6, k ? hot : '#7cbcea'); } const f = 1 - Math.exp(-((t % 6) * .9)); x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); for (let i = 0; i <= 60; i++) { const px = 520 + i * 10.5, u = i / 60, y = (1 - f) * (330 + Math.sin(u * 14 + t * 2) * 80) + f * (70 + Math.pow(u, 1.5) * 500 + Math.sin(u * 5) * 24); x[i ? 'lineTo' : 'moveTo'](px, y); } x.stroke(); },
  // Labs: hosts on a network, taken one after another
  'HackTheBox & TryHackMe Labs': (x, t) => { const n = [[545, 320], [690, 160], [700, 455], [850, 290], [880, 505], [985, 130], [1040, 380], [1110, 235]], e = [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5], [3, 6], [4, 6], [5, 7], [6, 7]], order = [0, 2, 3, 6, 7], p = (t * .7) % 7; e.forEach(([a, b]) => line(x, ...n[a], ...n[b], '#2c4a62', 2)); order.slice(1).forEach((b, i) => { const a = n[order[i]], q = n[b], f = Math.min(1, Math.max(0, p - i)); if (f) line(x, a[0], a[1], a[0] + (q[0] - a[0]) * f, a[1] + (q[1] - a[1]) * f, hot, 5); }); n.forEach(([a, b], i) => { const k = order.indexOf(i), own = k >= 0 && p >= k; x.fillStyle = own ? hot : '#0a141d'; x.strokeStyle = own ? '#ffb5a4' : '#79b9e6'; x.lineWidth = 3; x.beginPath(); x.roundRect(a - 30, b - 24, 60, 48, 7); x.fill(); x.stroke(); for (let k = 0; k < 3; k++) { x.fillStyle = own ? '#fff' : dim; x.fillRect(a - 18, b - 13 + k * 11, 26, 4); } }); }
};

/** One canvas per project title; call draw(t) to advance its animation. */
export const displays = (titles) => titles.map((title) => {
  const paint = art[title];
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; const x = canvas.getContext('2d');
  return { canvas, draw(t) { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0a1a26'); g.addColorStop(1, '#03080d'); x.fillStyle = g; x.fillRect(0, 0, W, H); paint(x, t); } };
});
