/* core.js: maths helpers, geometry builder, painted textures, shared shader code */
'use strict';
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
function RNG(seed) { let a = seed >>> 0; const f = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.pick = a => a[Math.floor(f() * a.length)]; f.r = (a, b) => a + (b - a) * f(); return f; }
const hexc = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }; // linear rgb

/* ---------- geometry builder: position, normal, uv, colour, layer+seed ---------- */
class GB {
  constructor(n = 256) { this.n = 0; this.cap = n; this.p = new Float32Array(n * 3); this.nn = new Int8Array(n * 4); this.u = new Float32Array(n * 2); this.c = new Uint8Array(n * 4); this.l = new Float32Array(n * 2); this.i = []; this.at(0, 0, 0, 0); this.seed = 0; }
  grow() { const g = (a, C) => { const b = new C(a.length * 2); b.set(a); return b; }; this.p = g(this.p, Float32Array); this.nn = g(this.nn, Int8Array); this.u = g(this.u, Float32Array); this.c = g(this.c, Uint8Array); this.l = g(this.l, Float32Array); this.cap *= 2; }
  at(x, y, z, a = 0) { this.ox = x; this.oy = y; this.oz = z; this.s = Math.sin(a); this.k = Math.cos(a); return this; }
  v(x, y, z, nx, ny, nz, u, v, L, c) {
    if (this.n >= this.cap) this.grow(); const n = this.n++, { s, k } = this;
    this.p[n * 3] = this.ox + x * k + z * s; this.p[n * 3 + 1] = this.oy + y; this.p[n * 3 + 2] = this.oz - x * s + z * k;
    this.nn[n * 4] = (nx * k + nz * s) * 127; this.nn[n * 4 + 1] = ny * 127; this.nn[n * 4 + 2] = (-nx * s + nz * k) * 127;
    this.u[n * 2] = u; this.u[n * 2 + 1] = v; this.l[n * 2] = L; this.l[n * 2 + 1] = this.seed;
    this.c[n * 4] = Math.sqrt(clamp(c[0], 0, 1)) * 255; this.c[n * 4 + 1] = Math.sqrt(clamp(c[1], 0, 1)) * 255; this.c[n * 4 + 2] = Math.sqrt(clamp(c[2], 0, 1)) * 255; this.c[n * 4 + 3] = 255; return n;
  }
  // corners counter-clockwise seen from outside, starting bottom-left
  quad(a, b, c, d, L, col, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
    let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    if (Math.abs(vx) + Math.abs(vy) + Math.abs(vz) < 1e-5) { vx = c[0] - a[0]; vy = c[1] - a[1]; vz = c[2] - a[2]; }
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const m = Math.hypot(nx, ny, nz) || 1; nx /= m; ny /= m; nz /= m;
    const i = this.v(...a, nx, ny, nz, u0, v0, L, col); this.v(...b, nx, ny, nz, u1, v0, L, col); this.v(...c, nx, ny, nz, u1, v1, L, col); this.v(...d, nx, ny, nz, u0, v1, L, col);
    this.i.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  tri(a, b, c, L, col, ua = [0, 0], ub = [1, 0], uc = [.5, 1]) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const m = Math.hypot(nx, ny, nz) || 1; nx /= m; ny /= m; nz /= m;
    const i = this.v(...a, nx, ny, nz, ...ua, L, col); this.v(...b, nx, ny, nz, ...ub, L, col); this.v(...c, nx, ny, nz, ...uc, L, col); this.i.push(i, i + 1, i + 2);
  }
  // box from y to y+h; us = metres per texture tile (x), vs (y). fit: whole tiles
  box(x, y, z, w, h, d, L, c, us = 2, vs = 2, o = {}) {
    const X = w / 2, Z = d / 2, f = o.fit, U = m => f ? Math.max(1, Math.round(m / us)) : m / us, V = f ? Math.max(1, Math.round(h / vs)) : h / vs, t = o.top ?? 1, X1 = X * t, Z1 = Z * (o.topz ?? t);
    const a = [x - X, y, z + Z], b = [x + X, y, z + Z], e = [x + X, y, z - Z], g = [x - X, y, z - Z], A = [x - X1, y + h, z + Z1], B = [x + X1, y + h, z + Z1], E = [x + X1, y + h, z - Z1], G = [x - X1, y + h, z - Z1];
    this.quad(a, b, B, A, o.front ?? L, c, 0, 0, U(w), V); this.quad(b, e, E, B, L, c, 0, 0, U(d), V); this.quad(e, g, G, E, L, c, 0, 0, U(w), V); this.quad(g, a, A, G, L, c, 0, 0, U(d), V);
    if (!o.open) this.quad(A, B, E, G, o.tl ?? (L >= 2 ? 1 : L), o.tc ?? c, 0, 0, w / 2, d / 2);
    if (o.bottom) this.quad(g, e, b, a, 0, c);
  }
  // pitched roof over w x d; ridge along x; hip 0..1 pulls the ridge ends in
  roof(x, y, z, w, h, d, L, c, hip = 0, wallL = 1, wc = c, ov = .35) {
    const X = w / 2, Z = d / 2 + ov, r = X - hip * Math.min(X, d / 2), sl = Math.hypot(Z, h) / 1.6, yy = y - ov * h / Z;
    const a = [x - X, yy, z + Z], b = [x + X, yy, z + Z], e = [x + X, yy, z - Z], g = [x - X, yy, z - Z], P = [x - r, y + h, z], Q = [x + r, y + h, z];
    this.quad(a, b, Q, P, L, c, 0, 0, w / 1.6, sl); this.quad(e, g, P, Q, L, c, 0, 0, w / 1.6, sl);
    const LL = hip ? L : wallL, cc = hip ? c : wc; this.tri(b, e, Q, LL, cc, [0, 0], [d / 1.6, 0], [d / 3.2, sl]); this.tri(g, a, P, LL, cc, [0, 0], [d / 1.6, 0], [d / 3.2, sl]);
  }
  roofZ(x, y, z, w, h, d, L, c, wc = c, wallL = 1) { // ridge along z
    const X = w / 2, Z = d / 2, sl = Math.hypot(X, h) / 1.6; const a = [x - X, y, z + Z], b = [x + X, y, z + Z], e = [x + X, y, z - Z], g = [x - X, y, z - Z], P = [x, y + h, z + Z], Q = [x, y + h, z - Z];
    this.quad(b, e, Q, P, L, c, 0, 0, d / 1.6, sl); this.quad(g, a, P, Q, L, c, 0, 0, d / 1.6, sl); this.tri(a, b, P, wallL, wc); this.tri(e, g, Q, wallL, wc);
  }
  pyr(x, y, z, w, h, d, L, c) { const X = w / 2, Z = d / 2, a = [x - X, y, z + Z], b = [x + X, y, z + Z], e = [x + X, y, z - Z], g = [x - X, y, z - Z], t = [x, y + h, z], s = h / 2, q = (p, r, m) => this.tri(p, r, t, L, c, [0, 0], [m / 2, 0], [m / 4, s]); q(a, b, w); q(b, e, d); q(e, g, w); q(g, a, d); }
  // surface of revolution. prof: [[r,y],...] bottom to top
  lathe(x, y, z, prof, seg, L, c, us = 2, vs = 2, rot = 0) {
    let acc = 0; for (let j = 0; j < prof.length - 1; j++) {
      const [r0, y0] = prof[j], [r1, y1] = prof[j + 1], len = Math.hypot(r1 - r0, y1 - y0); if (len < 1e-4) continue; const ny = (r0 - r1) / len, nr = (y1 - y0) / len, base = this.n, U = Math.max(1, Math.round(TAU * Math.max(r0, r1) / us));
      for (let i = 0; i <= seg; i++) { const a = rot + i / seg * TAU, s = Math.sin(a), k = Math.cos(a); this.v(x + s * r0, y + y0, z + k * r0, s * nr, ny, k * nr, i / seg * U, acc / vs, L, c); this.v(x + s * r1, y + y1, z + k * r1, s * nr, ny, k * nr, i / seg * U, (acc + len) / vs, L, c); }
      for (let i = 0; i < seg; i++) { const q = base + i * 2; this.i.push(q, q + 2, q + 3, q, q + 3, q + 1); } acc += len;
    }
  }
  cyl(x, y, z, r0, r1, h, seg, L, c, us, vs) { this.lathe(x, y, z, r1 > 0 ? [[r0, 0], [r1, h], [0, h]] : [[r0, 0], [0, h]], seg, L, c, us, vs); }
  ball(x, y, z, r, c, seg = 8, sy = 1, L = 0) { const p = [], m = Math.max(4, seg >> 1); for (let i = 0; i <= m; i++) { const a = -Math.PI / 2 + i / m * Math.PI; p.push([Math.cos(a) * r, Math.sin(a) * r * sy]); } const b = this.n; this.lathe(x, y, z, p, seg, L, c); void b; }
  // thin beam between two points
  beam(a, b, r, L, c) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1; let sx = -dz / l, sz = dx / l, m = Math.hypot(sx, sz); if (m < .01) { sx = 1; sz = 0; } else { sx /= m; sz /= m; } const ux = dy / l * sz, uy = (dz / l * sx - dx / l * sz), uz = -dy / l * sx; const P = (o, i, j) => [o[0] + (sx * i + ux * j) * r, o[1] + uy * j * r, o[2] + (sz * i + uz * j) * r]; const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let i = 0; i < 4; i++) { const e = q[i], f = q[(i + 1) % 4]; this.quad(P(a, ...e), P(b, ...e), P(b, ...f), P(a, ...f), L, c); this.quad(P(a, ...f), P(b, ...f), P(b, ...e), P(a, ...e), L, c); } }
  geo() {
    const g = new THREE.BufferGeometry(), n = this.n; g.setAttribute('position', new THREE.BufferAttribute(this.p.slice(0, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.nn.slice(0, n * 4), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(this.u.slice(0, n * 2), 2)); g.setAttribute('aCol', new THREE.BufferAttribute(this.c.slice(0, n * 4), 4, true)); g.setAttribute('aLay', new THREE.BufferAttribute(this.l.slice(0, n * 2), 2));
    g.setIndex(n > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1)); g.computeBoundingSphere(); return g;
  }
}

/* ---------- painted material layers ---------- */
const LAY = { flat: 0, plaster: 1, prgWinA: 2, prgWinB: 3, prgWinC: 4, prgShop: 5, prgDoor: 6, tile: 7, slate: 8, brick: 9, amsWinA: 10, amsWinB: 11, amsDoor: 12, amsShop: 13, ashlar: 14, gothic: 15, glass: 16, sett: 17, asphalt: 18, paving: 19, grass: 20, klinker: 21, wood: 22, palace: 23, gravel: 24, darkstone: 25, parWinA: 26, parWinB: 27, parShop: 28, parDoor: 29, zinc: 30, parRail: 31, metro: 32 };
const NLAY = 33;
function paintLayers(S) {
  const alb = new Uint8Array(S * S * 4 * NLAY), nrm = new Uint8Array(S * S * 4 * NLAY);
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true }); x.scale(S / 256, S / 256); return x; };
  const C = mk(), H = mk(), M = mk(), R = RNG(7); // colour, height, mask(r glass, g tint, b rough)
  const g3 = (r, g, b) => `rgb(${r * 255 | 0},${g * 255 | 0},${b * 255 | 0})`, gr = v => g3(v, v, v);
  // o: c colour, h height 0..1, g glass, t tint, r rough
  const st = o => { C.fillStyle = o.c || '#fff'; H.fillStyle = gr(o.h ?? .5); M.fillStyle = g3(o.g || 0, o.t ?? 1, o.r ?? .9); };
  const rect = (x, y, w, h, o) => { st(o); for (const k of [C, H, M]) k.fillRect(x, y, w, h); };
  const path = (f, o) => { st(o); for (const k of [C, H, M]) { k.beginPath(); f(k); k.fill(); } };
  const noise = (n, a, s = 3) => { for (let i = 0; i < n; i++) { const v = R(); C.fillStyle = v < .5 ? `rgba(0,0,0,${a * R()})` : `rgba(255,255,255,${a * R()})`; const w = s * (.4 + R()); C.fillRect(R() * 256, R() * 256, w, w); } };
  const stain = (n, a) => { for (let i = 0; i < n; i++) { const x = R() * 256, y = R() * 256, r = 14 + R() * 50, g = C.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(60,50,40,${a})`); g.addColorStop(1, 'rgba(60,50,40,0)'); C.fillStyle = g; for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) { C.save(); C.translate(dx, dy); C.fillRect(x - r, y - r, 2 * r, 2 * r); C.restore(); } } };
  const glass = (x, y, w, h, nx, ny, fr = '#f3efe6', bar = 4, ft = 0) => { // frame + panes
    rect(x, y, w, h, { c: fr, h: .42, t: ft, r: .6 }); const pw = (w - bar * (nx + 1)) / nx, ph = (h - bar * (ny + 1)) / ny;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const X = x + bar + i * (pw + bar), Y = y + bar + j * (ph + bar); rect(X, Y, pw, ph, { c: '#1d252b', h: .28, g: 1, t: 0, r: .08 }); const g = C.createLinearGradient(X, Y, X + pw, Y + ph); g.addColorStop(0, 'rgba(150,175,190,.38)'); g.addColorStop(.5, 'rgba(60,75,85,.12)'); g.addColorStop(1, 'rgba(10,14,18,.3)'); C.fillStyle = g; C.fillRect(X, Y, pw, ph); }
  };
  const bricks = (bw, bh, cols, mortar, o = {}) => { rect(0, 0, 256, 256, { c: mortar, h: .38, t: .75, r: .95 }); const rows = 256 / bh; for (let j = 0; j < rows; j++) for (let i = -1; i < 256 / bw + 1; i++) { const x = i * bw + (j % 2 ? bw / 2 : 0), k = ((i + 100) % (256 / bw)); const rr = RNG(j * 97 + (j % 2 ? k : k) * 13 + 5); const c = cols[Math.floor(rr() * cols.length)]; rect(x + .8, j * bh + .8, bw - 1.6, bh - 1.6, { c, h: .5 + rr() * .1, t: o.t ?? 1, r: o.r ?? .88 }); } };
  const BR = ['#fff', '#eee', '#dcdcdc', '#cfcfcf', '#f6f6f6', '#e2e2e2'];
  const done = L => {
    const c = C.getImageData(0, 0, S, S).data, h = H.getImageData(0, 0, S, S).data, m = M.getImageData(0, 0, S, S).data, o = L * S * S * 4;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4, k = o + ((S - 1 - y) * S + x) * 4, hx = h[(y * S + (x + 1) % S) * 4] - h[(y * S + (x + S - 1) % S) * 4], hy = h[(((y + 1) % S) * S + x) * 4] - h[(((y + S - 1) % S) * S + x) * 4]; alb[k] = c[i]; alb[k + 1] = c[i + 1]; alb[k + 2] = c[i + 2]; alb[k + 3] = m[i]; nrm[k] = clamp(128 - hx * .9, 0, 255); nrm[k + 1] = clamp(128 + hy * .9, 0, 255); nrm[k + 2] = m[i + 1]; nrm[k + 3] = m[i + 2]; }
  };
  const wall = (n = 500, a = .05) => { rect(0, 0, 256, 256, { c: '#f4f2ee', h: .5 }); stain(5, .05); noise(n, a); };
  // 0 flat
  rect(0, 0, 256, 256, { c: '#fff', h: .5, r: .7 }); done(0);
  wall(900, .06); done(1);
  // Prague: baroque window with hood
  wall(); rect(0, 246, 256, 10, { c: '#fbf8f0', h: .72, t: .35 }); rect(0, 252, 256, 4, { c: '#cfc8ba', h: .4, t: .5 }); rect(72, 62, 112, 150, { c: '#fbf8f0', h: .66, t: .3 }); glass(86, 76, 84, 128, 2, 3); rect(66, 206, 124, 10, { c: '#fbf8f0', h: .85, t: .3 }); C.fillStyle = 'rgba(40,30,20,.28)'; C.fillRect(68, 216, 120, 6); path(k => { k.moveTo(60, 58); k.lineTo(128, 28); k.lineTo(196, 58); }, { c: '#fbf8f0', h: .85, t: .3 }); path(k => { k.moveTo(82, 54); k.lineTo(128, 36); k.lineTo(174, 54); }, { c: '#ddd5c4', h: .6, t: .6 }); C.fillStyle = 'rgba(40,30,20,.3)'; C.fillRect(62, 58, 132, 6); C.fillRect(86, 76, 84, 8); done(2);
  // plain window
  wall(); rect(78, 66, 100, 144, { c: '#f6f2e8', h: .6, t: .5 }); glass(88, 76, 80, 126, 2, 2, '#efe9da'); rect(74, 206, 108, 8, { c: '#efe9da', h: .8, t: .4 }); C.fillStyle = 'rgba(40,30,20,.25)'; C.fillRect(76, 214, 104, 6); C.fillRect(88, 76, 80, 7); done(3);
  // Art Nouveau arched window, garland
  wall(); rect(0, 240, 256, 16, { c: '#fbf8f0', h: .75, t: .3 }); rect(20, 0, 14, 240, { c: '#fbf8f0', h: .64, t: .5 }); rect(222, 0, 14, 240, { c: '#fbf8f0', h: .64, t: .5 }); path(k => { k.arc(128, 86, 62, Math.PI, 0); k.lineTo(190, 214); k.lineTo(66, 214); }, { c: '#fbf8f0', h: .7, t: .3 }); path(k => { k.arc(128, 86, 48, Math.PI, 0); k.lineTo(176, 90); k.lineTo(80, 90); }, { c: '#26313a', h: .3, g: 1, t: 0, r: .08 }); glass(80, 90, 96, 116, 3, 2); rect(60, 206, 136, 10, { c: '#fbf8f0', h: .85, t: .3 }); for (let i = 0; i < 9; i++) path(k => k.arc(74 + i * 13.5, 20 + Math.sin(i / 8 * Math.PI) * 9, 6, 0, TAU), { c: i % 2 ? '#d8c48a' : '#efe6cc', h: .85, t: .2 }); done(4);
  // Prague shopfront
  rect(0, 0, 256, 256, { c: '#e9e4da', h: .5 }); noise(300, .05); for (let j = 0; j < 6; j++) rect(0, j * 43, 256, 2, { c: '#b9b2a4', h: .35 }); rect(0, 0, 256, 14, { c: '#fbf8f0', h: .8, t: .3 }); path(k => { k.moveTo(22, 256); k.lineTo(22, 92); k.quadraticCurveTo(22, 34, 128, 34); k.quadraticCurveTo(234, 34, 234, 92); k.lineTo(234, 256); }, { c: '#3a2a1e', h: .4, t: 0, r: .5 }); path(k => { k.moveTo(32, 232); k.lineTo(32, 92); k.quadraticCurveTo(34, 44, 128, 44); k.quadraticCurveTo(222, 44, 224, 92); k.lineTo(224, 232); }, { c: '#2a2f30', h: .25, g: 1, t: 0, r: .08 }); C.fillStyle = 'rgba(240,215,160,.18)'; C.fillRect(34, 90, 188, 140); for (const x of [94, 158]) rect(x, 44, 5, 200, { c: '#3a2a1e', h: .42, t: 0, r: .5 }); rect(24, 84, 208, 20, { c: '#4a3423', h: .5, t: 0, r: .5 }); C.fillStyle = '#e4c98a'; C.font = 'bold 13px serif'; C.fillText('·  K A V Á R N A  ·', 66, 99); for (let i = 0; i < 9; i++) { C.fillStyle = ['#c46', '#d93', '#69a', '#eee', '#7a5'][i % 5]; C.globalAlpha = .55; C.fillRect(40 + i * 20, 196 + (i % 3) * 6, 12, 30); C.globalAlpha = 1; } done(5);
  // Prague door and window, rusticated
  rect(0, 0, 256, 256, { c: '#e9e4da', h: .5 }); noise(300, .05); for (let j = 0; j < 6; j++) { rect(0, j * 43, 256, 2.5, { c: '#b9b2a4', h: .3 }); for (let i = 0; i < 4; i++) rect((i * 64 + (j % 2) * 32) % 256, j * 43, 2.5, 43, { c: '#b9b2a4', h: .3 }); } rect(0, 0, 256, 12, { c: '#fbf8f0', h: .8, t: .3 }); path(k => { k.arc(74, 96, 48, Math.PI, 0); k.lineTo(122, 256); k.lineTo(26, 256); }, { c: '#f6f0e2', h: .7, t: .3 }); path(k => { k.arc(74, 98, 38, Math.PI, 0); k.lineTo(112, 256); k.lineTo(36, 256); }, { c: '#5a3a22', h: .35, t: 0, r: .5 }); for (const x of [42, 78]) for (const y of [106, 156, 206]) rect(x, y, 28, 40, { c: '#6d4a2e', h: .42, t: 0, r: .5 }); rect(150, 84, 84, 116, { c: '#f6f0e2', h: .65, t: .3 }); glass(158, 92, 68, 100, 2, 2, '#e8e0cf'); done(6);
  // clay beaver-tail tiles
  rect(0, 0, 256, 256, { c: '#999', h: .2, r: .85 }); for (let j = 8; j >= -1; j--) for (let i = -1; i < 9; i++) { const v = RNG(((j + 9) % 9) * 31 + ((i + 8) % 8) * 7 + 3)(), y = 256 - (j + 1) * 32; void y; } for (let j = 0; j < 9; j++) for (let i = -1; i < 9; i++) { const jj = j % 8, v = RNG(jj * 31 + ((i + 8) % 8) * 7 + 3)(), X = i * 32 + (jj % 2 ? 16 : 0), Y = 256 - 32 * (8 - j) - 6; path(k => { k.moveTo(X + 1, Y - 34); k.lineTo(X + 31, Y - 34); k.lineTo(X + 31, Y - 4); k.quadraticCurveTo(X + 16, Y + 10, X + 1, Y - 4); }, { c: gr(.74 + v * .26), h: .35 + (jj % 2) * .12 + v * .1, r: .85 }); C.fillStyle = 'rgba(0,0,0,.2)'; C.fillRect(X + 1, Y - 8, 30, 2); } stain(4, .1); done(7);
  bricks(32, 16, ['#e8e8e8', '#d4d4d4', '#f4f4f4', '#c6c6c6'], '#777', { r: .55 }); done(8);
  bricks(32, 8, BR, '#c9c2b6'); stain(4, .06); done(9);
  // Amsterdam: tall sash window in brick
  bricks(32, 8, BR, '#c9c2b6'); rect(62, 24, 132, 12, { c: '#e9e2d2', h: .72, t: 0 }); rect(68, 36, 120, 184, { c: '#f7f5ee', h: .5, t: 0, r: .5 }); glass(76, 44, 104, 168, 3, 4, '#fbfaf5', 5); rect(64, 220, 128, 9, { c: '#d8d0bf', h: .8, t: 0 }); C.fillStyle = 'rgba(20,14,10,.35)'; C.fillRect(76, 44, 104, 9); C.fillRect(66, 229, 124, 5); done(10);
  // Amsterdam: wide window with green-black frame
  bricks(32, 8, BR, '#c9c2b6'); rect(52, 40, 152, 176, { c: '#f7f5ee', h: .55, t: 0, r: .5 }); glass(60, 48, 136, 160, 2, 2, '#20352c', 5); rect(48, 216, 160, 9, { c: '#d8d0bf', h: .8, t: 0 }); for (let i = 0; i < 9; i++) { const a = (i - 4.5) / 9 * 1.5, b = (i - 3.6) / 9 * 1.5; path(k => { k.moveTo(128 + Math.sin(a) * 104, 150 - Math.cos(a) * 112); k.lineTo(128 + Math.sin(b) * 104, 150 - Math.cos(b) * 112); k.lineTo(128 + Math.sin(b) * 128, 150 - Math.cos(b) * 138); k.lineTo(128 + Math.sin(a) * 128, 150 - Math.cos(a) * 138); }, { c: '#fff', h: .66 }); } C.fillStyle = 'rgba(20,14,10,.35)'; C.fillRect(60, 48, 136, 8); done(11);
  // Amsterdam door with fanlight + window
  bricks(32, 8, BR, '#c9c2b6'); rect(0, 0, 256, 12, { c: '#efe9da', h: .8, t: 0 }); rect(0, 212, 256, 44, { c: '#8d8a84', h: .58, t: 0 }); rect(26, 34, 84, 222, { c: '#f7f5ee', h: .66, t: 0, r: .5 }); rect(38, 88, 60, 168, { c: '#17382c', h: .4, t: 0, r: .25 }); for (const y of [100, 176]) for (const x of [44, 71]) rect(x, y, 21, 62, { c: '#1e4537', h: .46, t: 0, r: .25 }); path(k => k.arc(92, 172, 3, 0, TAU), { c: '#e0bd5a', h: .9, t: 0, r: .3 }); glass(38, 46, 60, 36, 3, 1, '#f7f5ee', 3); rect(134, 40, 104, 168, { c: '#f7f5ee', h: .55, t: 0, r: .5 }); glass(142, 48, 88, 152, 2, 3, '#fbfaf5', 5); done(12);
  // Amsterdam shop
  rect(0, 0, 256, 256, { c: '#1d3a31', h: .5, t: .55, r: .4 }); rect(0, 0, 256, 40, { c: '#f1e6c8', h: .75, t: .3, r: .5 }); C.fillStyle = '#23301f'; C.font = 'bold 17px serif'; C.fillText('BLOEMEN & KAAS', 48, 27); rect(12, 48, 150, 164, { c: '#2b3033', h: .25, g: 1, t: 0, r: .06 }); C.fillStyle = 'rgba(240,215,160,.2)'; C.fillRect(12, 80, 150, 130); rect(86, 48, 5, 164, { c: '#1d3a31', h: .5, t: .55, r: .4 }); for (let i = 0; i < 8; i++) path(k => k.arc(24 + i * 18, 200 - (i % 2) * 9, 9, 0, TAU), { c: ['#e8b93c', '#d9772b', '#c33b3b', '#eee'][i % 4], h: .4, g: .5, t: 0 }); rect(174, 48, 66, 208, { c: '#24463b', h: .55, t: .4, r: .35 }); rect(184, 62, 46, 130, { c: '#2b3033', h: .3, g: 1, t: 0, r: .06 }); rect(0, 244, 174, 12, { c: '#6a675f', h: .6, t: 0 }); done(13);
  bricks(64, 32, ['#f4f0e6', '#e6e0d2', '#dcd6c8', '#ece7da', '#d2ccbe'], '#a39c8d', { r: .92 }); stain(7, .12); noise(500, .06); done(14);
  // Gothic lancet
  bricks(64, 32, ['#eee8da', '#ddd6c6', '#cfc8b8'], '#8f8878'); stain(6, .16); { const L2 = (w, k) => { k.moveTo(128 - w, 246); k.lineTo(128 - w, 110); k.quadraticCurveTo(128 - w, 50, 128, 14); k.quadraticCurveTo(128 + w, 50, 128 + w, 110); k.lineTo(128 + w, 246); }; path(k => L2(74, k), { c: '#e8e2d2', h: .8, t: .7 }); path(k => L2(60, k), { c: '#26303a', h: .2, g: 1, t: 0, r: .15 }); const cols = ['rgba(160,50,50,.5)', 'rgba(50,90,160,.55)', 'rgba(200,160,60,.45)', 'rgba(60,130,90,.45)']; for (let i = 0; i < 40; i++) { C.fillStyle = cols[i % 4]; C.fillRect(72 + (i % 5) * 23, 70 + Math.floor(i / 5) * 22, 20, 19); } for (const x of [106, 146]) rect(x, 60, 5, 186, { c: '#d8d1c0', h: .7, t: .7 }); rect(68, 122, 120, 5, { c: '#d8d1c0', h: .7, t: .7 }); } done(15);
  rect(0, 0, 256, 256, { c: '#c9ced0', h: .55, r: .4 }); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) rect(i * 128 + 6, j * 128 + 6, 116, 104, { c: '#33434d', h: .3, g: 1, t: 0, r: .05 }); done(16);
  // Prague granite setts laid in rows
  rect(0, 0, 256, 256, { c: '#77736c', h: .15, r: 1 }); for (let j = 0; j < 16; j++) for (let i = -1; i < 17; i++) { const q = RNG(j * 57 + ((i + 16) % 16) * 11 + 1), v = q(); path(k => { const x = i * 16 + (j % 2 ? 8 : 0) + q() * 1.2 - .6 + 1.4, y = j * 16 + 1.4, w = 13.2, h = 13.2; k.moveTo(x + 3, y); k.arcTo(x + w, y, x + w, y + h, 4); k.arcTo(x + w, y + h, x, y + h, 4); k.arcTo(x, y + h, x, y, 4); k.arcTo(x, y, x + w, y, 4); }, { c: gr(.52 + v * .3), h: .55 + v * .3, r: .75 }); } done(17);
  rect(0, 0, 256, 256, { c: '#6b6c6e', h: .5, r: .9 }); for (let i = 0; i < 5200; i++) { const v = R(); rect(R() * 256, R() * 256, 1.5, 1.5, { c: gr(.3 + v * .3), h: .42 + v * .2, r: .9 }); } stain(4, .12); C.strokeStyle = 'rgba(30,30,32,.35)'; for (let i = 0; i < 2; i++) { C.beginPath(); let x = R() * 256, y = R() * 256; C.moveTo(x, y); for (let k = 0; k < 7; k++) C.lineTo(x += R.r(-26, 26), y += R.r(-26, 26)); C.stroke(); } done(18);
  // Prague mosaic pavement: small cubes, two tones
  rect(0, 0, 256, 256, { c: '#8a867e', h: .3, r: 1 }); for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const v = RNG(j * 131 + i * 7)(), dark = ((i >> 2) + (j >> 2)) % 4 === 0; rect(i * 8 + .7, j * 8 + .7, 6.6, 6.6, { c: gr((dark ? .48 : .74) + v * .12), h: .5 + v * .12, r: .8 }); } done(19);
  rect(0, 0, 256, 256, { c: '#8f9a5e', h: .5, r: 1 }); for (let i = 0; i < 6500; i++) { const v = R(); C.strokeStyle = `rgba(${70 + v * 90 | 0},${90 + v * 80 | 0},${40 + v * 30 | 0},.6)`; const x = R() * 256, y = R() * 256; C.beginPath(); C.moveTo(x, y); C.lineTo(x + R.r(-2, 2), y - 4 - R() * 4); C.stroke(); } done(20);
  // Amsterdam klinker bricks
  bricks(32, 16, ['#cbb3a6', '#b99c8e', '#a98a7c', '#c4a797', '#96796c', '#b9a598'], '#6f655c', { r: .8 }); noise(400, .06); done(21);
  rect(0, 0, 256, 256, { c: '#ddd', h: .4 }); for (let i = 0; i < 8; i++) { rect(i * 32 + 1, 0, 30, 256, { c: gr(.74 + R() * .24), h: .55, r: .75 }); C.strokeStyle = 'rgba(40,25,10,.15)'; for (let k = 0; k < 5; k++) { C.beginPath(); const x = i * 32 + 4 + R() * 24; C.moveTo(x, 0); C.bezierCurveTo(x + 4, 80, x - 4, 170, x, 256); C.stroke(); } } done(22);
  // palace bay, pilaster + pedimented window
  bricks(64, 32, ['#f8f5ec', '#f1ecdf', '#ece7da'], '#cfc8b8'); rect(0, 0, 34, 256, { c: '#fffaf0', h: .8, t: .7 }); rect(0, 0, 40, 18, { c: '#fffaf0', h: .92, t: .6 }); rect(0, 244, 256, 12, { c: '#fffaf0', h: .85, t: .6 }); rect(92, 62, 112, 152, { c: '#fffaf0', h: .72, t: .6 }); glass(104, 74, 88, 130, 2, 3); path(k => { k.moveTo(82, 58); k.lineTo(148, 30); k.lineTo(214, 58); }, { c: '#fffaf0', h: .9, t: .6 }); rect(86, 208, 124, 10, { c: '#fffaf0', h: .9, t: .6 }); C.fillStyle = 'rgba(40,30,20,.25)'; C.fillRect(34, 0, 5, 256); C.fillRect(84, 58, 128, 5); C.fillRect(104, 74, 88, 8); done(23);
  rect(0, 0, 256, 256, { c: '#c8b48c', h: .5, r: 1 }); for (let i = 0; i < 5000; i++) { const v = R(); rect(R() * 256, R() * 256, 2.4, 2, { c: `rgb(${150 + v * 80 | 0},${132 + v * 74 | 0},${98 + v * 62 | 0})`, h: .4 + v * .3, r: 1 }); } done(24);
  bricks(64, 32, ['#8a8175', '#6f685e', '#9b9183', '#5e574e', '#7b7368'], '#453f38', { r: .95 }); stain(14, .35); noise(700, .1); done(25);
  // Paris: French window with iron railing between stone piers
  const cut = () => { bricks(128, 42.66, ['#fbf7ea', '#f6f0df', '#f2ebd8'], '#cfc5ab', { r: .92 }); stain(5, .06); noise(260, .04); };
  cut(); rect(0, 240, 256, 16, { c: '#fffaf0', h: .82, t: .8 }); rect(76, 26, 104, 214, { c: '#fffaf0', h: .68, t: .8 }); glass(86, 38, 84, 202, 2, 4, '#f4f2ec', 5); path(k => { k.moveTo(66, 26); k.lineTo(190, 26); k.lineTo(182, 12); k.lineTo(74, 12); }, { c: '#fffaf0', h: .9, t: .8 }); path(k => { k.moveTo(118, 26); k.lineTo(138, 26); k.lineTo(134, 4); k.lineTo(122, 4); }, { c: '#f2e9d2', h: .98, t: .8 }); C.fillStyle = 'rgba(40,30,20,.3)'; C.fillRect(86, 38, 84, 9); const iron2 = { c: '#17191c', h: .9, t: 0, r: .4 }; rect(74, 172, 108, 5, iron2); rect(74, 234, 108, 5, iron2); for (let i = 0; i < 12; i++) rect(77 + i * 9.1, 176, 2.4, 60, iron2); for (let i = 0; i < 5; i++) for (const r of [8, 4.5]) { for (const k of [C, H, M]) { k.lineWidth = 2; k.strokeStyle = k === C ? '#17191c' : k === H ? gr(.9) : g3(0, 0, .4); k.beginPath(); k.arc(90 + i * 19, 205, r, 0, TAU); k.stroke(); } } done(26);
  // Paris: plain window with folded shutters
  wall(700, .05); rect(84, 48, 88, 164, { c: '#f3ecda', h: .56, t: .6 }); glass(92, 56, 72, 150, 2, 3, '#f1efe8', 4); for (const x of [46, 172]) { rect(x, 50, 38, 160, { c: '#e9e8e2', h: .7, t: 0, r: .7 }); for (let j = 0; j < 22; j++) rect(x + 4, 55 + j * 7, 30, 2.5, { c: '#b9b8b0', h: .5, t: 0 }); } rect(80, 208, 96, 7, { c: '#efe6d0', h: .8, t: .5 }); C.fillStyle = 'rgba(40,30,20,.28)'; C.fillRect(92, 56, 72, 8); rect(90, 184, 76, 3, iron2); for (let i = 0; i < 9; i++) rect(92 + i * 9, 186, 2, 22, iron2); done(27);
  // Paris: painted wooden shopfront
  rect(0, 0, 256, 256, { c: '#f3ecda', h: .5, t: .3 }); rect(8, 22, 240, 234, { c: '#f2f2f2', h: .62, t: 1, r: .4 }); rect(14, 28, 228, 30, { c: '#dcdcdc', h: .55, t: 1, r: .4 }); C.strokeStyle = '#d9b45a'; C.lineWidth = 2; C.strokeRect(18, 32, 220, 22); for (const x of [18, 96, 174]) { rect(x, 66, 66, 136, { c: '#20272a', h: .22, g: 1, t: 0, r: .06 }); C.fillStyle = 'rgba(245,215,160,.2)'; C.fillRect(x, 120, 66, 82); rect(x, 92, 66, 3, { c: '#eee', h: .5, t: 1, r: .4 }); } rect(96, 200, 66, 56, { c: '#e6e6e6', h: .5, t: 1, r: .4 }); for (const x of [18, 174]) rect(x + 6, 212, 54, 32, { c: '#cfcfcf', h: .5, t: 1, r: .4 }); for (let i = 0; i < 7; i++) path(k => k.arc(28 + i * 33, 192, 7, 0, TAU), { c: ['#d9a441', '#c4502e', '#efe3c4', '#8a9a4a'][i % 4], h: .4, g: .5, t: 0 }); rect(0, 0, 256, 20, { c: '#fffaf0', h: .85, t: .6 }); done(28);
  // Paris: carriage door in channelled stone
  cut(); for (let j = 0; j < 6; j++) rect(0, j * 43, 256, 3, { c: '#b9ae93', h: .3, t: .8 }); rect(0, 0, 256, 16, { c: '#fffaf0', h: .85, t: .8 }); path(k => { k.arc(82, 104, 58, Math.PI, 0); k.lineTo(140, 256); k.lineTo(24, 256); }, { c: '#fffaf0', h: .75, t: .8 }); path(k => { k.arc(82, 106, 48, Math.PI, 0); k.lineTo(130, 256); k.lineTo(34, 256); }, { c: '#1d3d3a', h: .4, t: 0, r: .3 }); for (const x of [40, 86]) for (const y of [116, 186]) rect(x, y, 38, 60, { c: '#255049', h: .5, t: 0, r: .3 }); path(k => k.arc(88, 182, 4, 0, TAU), { c: '#e0bd5a', h: .9, t: 0, r: .3 }); rect(168, 80, 66, 120, { c: '#fffaf0', h: .65, t: .8 }); glass(174, 86, 54, 108, 2, 3, '#f1efe8', 4); for (let i = 0; i < 7; i++) rect(176 + i * 8, 86, 2, 108, iron2); done(29);
  // zinc with standing seams, iron balcony rail, bevelled metro tile
  rect(0, 0, 256, 256, { c: '#e9edf0', h: .45, r: .42 }); stain(8, .1); noise(300, .05); for (let i = 0; i < 4; i++) rect(i * 64, 0, 5, 256, { c: '#ffffff', h: .85, r: .4 }); done(30);
  rect(0, 0, 256, 256, { c: '#d9d0b8', h: .2, t: 1, r: .9 }); rect(0, 0, 256, 16, iron2); rect(0, 236, 256, 14, iron2); rect(0, 40, 256, 5, iron2); for (let i = 0; i < 16; i++) rect(i * 16 + 2, 10, 5, 236, iron2); for (let i = 0; i < 4; i++) { for (const k of [C, H, M]) { k.lineWidth = 7; k.strokeStyle = k === C ? '#17191c' : k === H ? gr(.95) : g3(0, 0, .4); for (const [r, y] of [[22, 138], [11, 138], [12, 84], [12, 194]]) { k.beginPath(); k.arc(i * 64 + 32, y, r, 0, TAU); k.stroke(); } } } done(31);
  rect(0, 0, 256, 256, { c: '#b9b9b2', h: .3, r: .5 }); for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { const x = i * 64 + (j % 2 ? 32 : 0), y = j * 32; rect(x + 1, y + 1, 62, 30, { c: '#f1f1ec', h: .5, r: .12 }); rect(x + 7, y + 6, 50, 20, { c: '#fdfdf9', h: .8, r: .1 }); } done(32);
  const arr = d => { const t = new THREE.DataArrayTexture(d, S, S, NLAY); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 6; t.needsUpdate = true; return t; };
  return [arr(alb), arr(nrm)];
}
// tileable value noise: rg = gradient, b = fbm, a = fbm2
function noiseTex(N = 256) {
  const grid = (n, s) => { const r = RNG(s), g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = r(); return (x, y) => { x *= n; y *= n; const xi = Math.floor(x), yi = Math.floor(y), fx = sm(x - xi), fy = sm(y - yi), q = (a, b) => g[((b % n + n) % n) * n + (a % n + n) % n]; return lerp(lerp(q(xi, yi), q(xi + 1, yi), fx), lerp(q(xi, yi + 1), q(xi + 1, yi + 1), fx), fy); }; };
  const os = [[4, .5], [8, .25], [16, .13], [32, .07], [64, .05]].map(([n, a], i) => [grid(n, 11 + i), grid(n, 91 + i), a]); const h = new Float32Array(N * N), h2 = new Float32Array(N * N), d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (const [f, g, a] of os) { h[y * N + x] += f(x / N, y / N) * a; h2[y * N + x] += g(x / N, y / N) * a; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, k = i * 4; d[k] = clamp(128 + (h[y * N + (x + 1) % N] - h[i]) * 1500, 0, 255); d[k + 1] = clamp(128 + (h[((y + 1) % N) * N + x] - h[i]) * 1500, 0, 255); d[k + 2] = clamp((h[i] - .2) / .6, 0, 1) * 255; d[k + 3] = clamp((h2[i] - .2) / .6, 0, 1) * 255; }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
function dotTex(stops, S = 64) { const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); stops.forEach(([a, b]) => g.addColorStop(a, b)); x.fillStyle = g; x.fillRect(0, 0, S, S); return new THREE.CanvasTexture(c); }

/* ---------- shared uniforms and shader patches ---------- */
const U = { uT: { value: 0 }, uNight: { value: 0 }, uSnow: { value: 0 }, uWet: { value: 0 }, uRain: { value: 0 }, uLit: { value: .3 }, uShop: { value: 1 }, uWind: { value: .3 }, uInfo: { value: null }, uHgt: { value: null }, uMask: { value: null }, uOrg: { value: null }, uAlb: { value: null }, uNrm: { value: null }, uNoise: { value: null }, uLamp: { value: null }, uGL: { value: null }, uLeaf: { value: null }, uLeafAmt: { value: 1 }, uGrass: { value: null } };
const GLSL_V = `varying vec3 vWP; varying vec3 vWN; varying vec2 vTuv; varying vec2 vLay; varying vec3 vTint;
attribute vec4 aCol; attribute vec2 aLay; uniform float uT; uniform float uWind;`;
const GLSL_F = `varying vec3 vWP; varying vec3 vWN; varying vec2 vTuv; varying vec2 vLay; varying vec3 vTint;
precision highp sampler2DArray;
uniform float uT,uNight,uSnow,uWet,uRain,uLit,uShop,uLeafAmt; uniform sampler2D uInfo,uHgt,uMask,uNoise; uniform vec3 uOrg,uLamp,uLeaf,uGrass; uniform sampler2DArray uAlb,uNrm; uniform vec4 uGL;
float gGlass; vec3 gN2; float gRough; vec4 gInf;
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
vec2 wuv(){return (vWP.xz-uOrg.xy)/uOrg.z;}
vec3 bend(vec3 N,vec2 t,vec2 uvv,vec3 vp){vec3 a=dFdx(vp),b=dFdy(vp);vec2 c=dFdx(uvv),d=dFdy(uvv);vec3 T=a*d.y-b*c.y,B=b*c.x-a*d.x;float s=max(dot(T,T),dot(B,B));if(s<1e-20)return N;float q=inversesqrt(s)*(c.x*d.y-c.y*d.x<0.?-1.:1.);return normalize(N+T*q*t.x+B*q*t.y);}
`;
const GLSL_LAMP = `gInf=texture2D(uInfo,wuv());if(vWP.y<-7.){gInf.r=0.;gInf.g=0.;}{float gh=texture2D(uHgt,wuv()).r*128.;float hh=max(0.,vWP.y-gh-3.5);float lr=gInf.r*(1.25-gInf.r*.55);totalEmissiveRadiance+=diffuseColor.rgb*uLamp*lr*exp(-hh*.3)*uNight;}`;
// opt: layers (use painted arrays), inst (instanceColor tint where aLay.y<0), sway, body(extra vertex code), leaf
function worldMat(o = {}, base = {}) {
  const m = new THREE.MeshStandardMaterial(Object.assign({ roughness: .8, metalness: 0 }, base));
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL_V + (o.vpars || ''))
      .replace('#include <beginnormal_vertex>', (o.vpre || '') + '\n#include <beginnormal_vertex>\n' + (o.vnorm || ''))
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      ${o.vbody || ''}
      { mat4 wm=modelMatrix;
      #ifdef USE_INSTANCING
        wm=modelMatrix*instanceMatrix;
      #endif
      ${o.sway ? `{vec4 q=wm*vec4(transformed,1.);float k=smoothstep(2.,9.,transformed.y)*uWind;transformed.x+=sin(uT*1.7+q.x*.4+q.z*.3+transformed.y)*.13*k;transformed.z+=cos(uT*1.3+q.z*.5+transformed.x*2.)*.1*k;}` : ''}
      vWP=(wm*vec4(transformed,1.)).xyz; vWN=normalize(mat3(wm)*objectNormal); }
      vTuv=uv; ${o.novc ? 'vLay=vec2(0.);vTint=vec3(1.);' : 'vLay=aLay; vTint=aCol.rgb*aCol.rgb;'}
      #ifdef USE_INSTANCING_COLOR
        if(vLay.y<0.) vTint*=instanceColor;
      #endif
      ${o.vtint || ''}`)
      .replace('#include <color_vertex>', '');
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_F + (o.fpars || ''));
    const snow = `{float n=texture2D(uNoise,vWP.xz*.07).b;float k=smoothstep(.38,.72,vWN.y+(n-.5)*.35)*smoothstep(0.,.35,uSnow*1.25-n*.35)*(1.-gGlass);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.95),k);gRough=mix(gRough,.75,k);gN2*=1.-k;}`;
    f = f.replace('#include <color_fragment>', o.color || (o.layers ? `
      vec3 t3=vec3(vTuv,vLay.x>59.5?0.:floor(vLay.x+.5)); vec4 A=texture(uAlb,t3),B=texture(uNrm,t3); vec3 bc=A.rgb*A.rgb*(A.rgb*.3+.7);
      diffuseColor.rgb=bc*mix(vec3(1.),vTint,B.b); gGlass=A.a; gRough=B.a; gN2=vec3(B.rg*2.-1.,0.);
      {float w=texture2D(uNoise,vWP.xz*.011+vWP.y*.006).b;diffuseColor.rgb*=mix(1.,.86+w*.26,1.-gGlass);}
      ` + (o.nosnow ? '' : 'gRough=mix(gRough,gRough*.6,uWet*(1.-gGlass)); diffuseColor.rgb*=1.-uWet*.16*(1.-gGlass);' + snow) : `
      diffuseColor.rgb*=vTint; gGlass=0.; gRough=roughness; gN2=vec3(0.);` + (o.nosnow ? '' : snow)));
    f = f.replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gRough;')
      .replace('#include <normal_fragment_maps>', o.layers ? 'normal=bend(normal,gN2.xy*1.1,vTuv,-vViewPosition);' : (o.nfrag || ''))
      .replace('#include <emissivemap_fragment>', `${GLSL_LAMP}
      ${o.layers ? `if(gGlass>.02){vec2 sl=floor(vLay+.5);vec2 ce=floor(vTuv)+vec2(sl.y*1.7,sl.x*3.1);float r=fract(sin(dot(ce,vec2(12.9898,78.233)))*43758.5453);float shop=(vLay.x>4.5&&vLay.x<5.5)||(vLay.x>12.5&&vLay.x<13.5)||(vLay.x>27.5&&vLay.x<28.5)?1.:0.;float on=mix(step(r,uLit),step(r,.85)*uShop,shop);vec3 wc=mix(vec3(1.,.5,.17),vec3(1.,.68,.36),fract(r*7.3));wc=r*13.7-floor(r*13.7)<.06?vec3(.5,.7,1.):wc;float v=fract(vTuv.y);totalEmissiveRadiance+=wc*gGlass*on*uNight*(.35+.65*v)*(shop>.5?.55:.5);}` : ''}
      {float ao=1.-gInf.g*.55*exp(-max(0.,vWP.y-texture2D(uHgt,wuv()).r*128.)*.45);diffuseColor.rgb*=ao;}
      ${o.fend || ''}`);
    s.fragmentShader = f; m.userData.shader = s;
  };
  m.customProgramCacheKey = () => JSON.stringify(Object.keys(o)) + (o.key || '');
  return m;
}
const GROUND_COLOR = `
  vec2 P=vWP.xz; vec4 M=texture2D(uMask,wuv()); vec4 nz=texture2D(uNoise,P*.013); vec4 nz2=texture2D(uNoise,P*.09);
  float as=smoothstep(.42,.58,M.r),pv=smoothstep(.42,.58,M.g),gr=smoothstep(.3,.7,M.b+(nz2.b-.5)*.35);
  #define LL(n,s) texture(uAlb,vec3(P*s,n))
  #define LN(n,s) texture(uNrm,vec3(P*s,n))
  vec3 c0=LL(uGL.x,uGL.y).rgb, n0=LN(uGL.x,uGL.y).rgb; float r0=.8;
  vec3 cp=LL(uGL.z,uGL.w).rgb; n0=mix(n0,LN(uGL.z,uGL.w).rgb,pv);
  vec3 ca=LL(18.,.22).rgb; n0=mix(n0,LN(18.,.22).rgb,as); ca=mix(ca,ca*vec3(1.35,.62,.5),pv);
  vec3 cg=LL(20.,.3).rgb*uGrass; n0=mix(n0,LN(20.,.3).rgb,gr);
  vec3 cc=mix(c0,cp,pv); cc=mix(cc,ca*.72,as); cc=mix(cc,cg,gr); if(M.r>.25&&M.b>.25&&M.g<.2) {vec3 gv=LL(24.,.3).rgb; cc=mix(cc,gv,smoothstep(.3,.5,min(M.r,M.b)));gr=0.;}
  cc*=.78+nz.b*.42; diffuseColor.rgb=cc*cc; gGlass=0.; gRough=mix(.82,.92,as); gN2=vec3((n0.rg*2.-1.)*.8,0.);
  float pud=smoothstep(.52,.6,nz.a+nz2.a*.12+uWet*.16-.12)*uWet*(1.-gr); diffuseColor.rgb*=1.-uWet*.42*(1.-gr*.5); gRough=mix(gRough,mix(.42,.05,pud),uWet*(1.-gr)); gN2*=1.-pud*.96;
  if(uRain>.01){vec2 q=P*2.2;vec2 id=floor(q);float ph=fract(uT*1.4+h21(id));vec2 f2=fract(q)-.5-(vec2(h21(id+7.),h21(id+3.))-.5)*.5;float d=length(f2);float rg=sin((d-ph*.45)*42.)*smoothstep(.09,0.,abs(d-ph*.45))*(1.-ph)*uRain;gN2.xy+=normalize(f2+1e-4)*rg*.5*(1.-gr);}
  {float k=smoothstep(.0,.42,uSnow*1.5-nz2.b*.35-as*.62-nz.b*.18-(1.-gr)*.12+gr*.25)*smoothstep(0.,.08,uSnow);vec3 sc=mix(vec3(.86,.9,.96),vec3(.6,.6,.61),as*.6);diffuseColor.rgb=mix(diffuseColor.rgb,sc,k);gRough=mix(gRough,.8,k);gN2*=1.-k*.8;}
`;
function groundMat(cut) {
  return worldMat({ novc: 1, key: cut ? 'gc' : 'g', color: (cut ? 'if(texture2D(uInfo,wuv()).b>.5)discard;' : '') + GROUND_COLOR, nfrag: `{vec3 tw=normalize((viewMatrix*vec4(gN2.x,0.,-gN2.y,0.)).xyz+1e-5)*length(gN2.xy)*.55;normal=normalize(normal+tw);}` }, cut ? {} : { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
}
