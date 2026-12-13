'use strict';
// Sinh họa tiết "sóng ánh sáng" (dải lụa tím-trắng) cho giao diện Lux → images/lux-waves-dark.svg / lux-waves-light.svg
// Tự vẽ bằng toán học (nhiều sợi bám theo một đường cong gốc, chụm lại rồi tách ra) — KHÔNG dùng ảnh của bên thứ ba.
// Chạy lại: node scripts/gen-lux-waves.js
const fs = require('fs'), path = require('path');
const W = 2400, H = 1350;

// bộ sinh ngẫu nhiên cố định → ra cùng một hình mỗi lần chạy
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const r2 = (n) => Math.round(n * 10) / 10;

// Catmull-Rom → Bézier
function smooth(pts) {
  let d = 'M' + r2(pts[0][0]) + ' ' + r2(pts[0][1]);
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += 'C' + r2(c1[0]) + ' ' + r2(c1[1]) + ' ' + r2(c2[0]) + ' ' + r2(c2[1]) + ' ' + r2(p2[0]) + ' ' + r2(p2[1]);
  }
  return d;
}

// một dải: đường gốc + n sợi, độ xoè thay đổi dọc theo dải
function ribbon(base, n, spread, phase) {
  const out = [];
  for (let k = 0; k < n; k++) {
    const t = n === 1 ? 0 : (k / (n - 1)) * 2 - 1; // -1 … 1
    const pts = base.map((p, i) => {
      const u = i / (base.length - 1);
      const env = 0.12 + 0.88 * Math.pow(Math.abs(Math.sin(Math.PI * (u * 1.5 + phase))), 1.3); // chỗ chụm, chỗ xoè
      const wob = Math.sin(u * 9 + k * 0.55 + phase * 6) * 7 * env;
      return [p[0] + t * 0.18 * spread * env, p[1] + t * spread * env + wob];
    });
    out.push({ d: smooth(pts), t });
  }
  return out;
}

const A = [[-200, 1010], [260, 930], [640, 640], [1020, 520], [1380, 640], [1720, 520], [2080, 250], [2600, 150]];   // dải lớn: chạy từ trái-dưới lên phải-trên
const B = [[-200, 330], [300, 480], [700, 760], [1150, 880], [1600, 800], [2000, 960], [2600, 1180]];                // dải phụ phía dưới

function palette(mode) {
  return mode === 'dark'
    ? { core: '#ffffff', mid: '#d9ccff', edge: '#8f6bff', deep: '#5b34e8', warm: '#f0b8ff', cool: '#9bbcff', glow1: '#7c4dff', glow2: '#c6a8ff' }
    : { core: '#6a3fe0', mid: '#8a63f2', edge: '#b79bff', deep: '#4b2bb8', warm: '#d99cf0', cool: '#7d9bf0', glow1: '#b9a2ff', glow2: '#e0c8ff' };
}

function build(mode) {
  const P = palette(mode), dk = mode === 'dark', a = dk ? 1 : 0.62;
  const strands = (rib, widthK, alphaK) => rib.map((s, i) => {
    const at = Math.abs(s.t), c = at < 0.28 ? P.core : at < 0.6 ? (i % 4 === 0 ? P.cool : P.mid) : (i % 5 === 0 ? P.warm : i % 3 === 0 ? P.cool : P.edge);
    const w = (at < 0.28 ? 1.9 : at < 0.6 ? 1.35 : 1) * widthK, op = (at < 0.28 ? 1 : at < 0.6 ? 0.78 : 0.5) * alphaK * a;
    return '<path d="' + s.d + '" stroke="' + c + '" stroke-width="' + r2(w) + '" stroke-opacity="' + r2(op * 100) / 100 + '"/>';
  }).join('');
  const rA = ribbon(A, 34, 230, 0.05), rB = ribbon(B, 26, 170, 0.32);
  const glowBlur = dk ? 26 : 34, softBlur = dk ? 7 : 10;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice">' +
    '<defs>' +
    '<filter id="g1" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="' + glowBlur + '"/></filter>' +
    '<filter id="g2" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="' + softBlur + '"/></filter>' +
    '<radialGradient id="h1" cx="68%" cy="34%" r="46%"><stop offset="0" stop-color="' + P.glow1 + '" stop-opacity="' + (dk ? 0.34 : 0.22) + '"/><stop offset="1" stop-color="' + P.glow1 + '" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="h2" cx="16%" cy="74%" r="40%"><stop offset="0" stop-color="' + P.glow2 + '" stop-opacity="' + (dk ? 0.2 : 0.2) + '"/><stop offset="1" stop-color="' + P.glow2 + '" stop-opacity="0"/></radialGradient>' +
    '</defs>' +
    '<rect width="' + W + '" height="' + H + '" fill="url(#h1)"/><rect width="' + W + '" height="' + H + '" fill="url(#h2)"/>' +
    '<g fill="none" stroke-linecap="round" filter="url(#g1)" style="mix-blend-mode:' + (dk ? 'screen' : 'multiply') + '">' + strands(rA, 5.5, 0.7) + strands(rB, 5, 0.5) + '</g>' +
    '<g fill="none" stroke-linecap="round" filter="url(#g2)">' + strands(rA, 4.2, 0.95) + strands(rB, 3.8, 0.7) + '</g>' +
    '<g fill="none" stroke-linecap="round">' + strands(rA, 1.7, 1) + strands(rB, 1.5, 0.8) + '</g>' +
    '</svg>';
}

const out = path.join(__dirname, '..', 'images');
for (const m of ['dark', 'light']) { seed = 7; fs.writeFileSync(path.join(out, 'lux-waves-' + m + '.svg'), build(m)); console.log('lux-waves-' + m + '.svg', fs.statSync(path.join(out, 'lux-waves-' + m + '.svg')).size, 'bytes'); }
