// The kaleidoscope "in the front of the interior" (ILN 1845), which "regularly constructs a splendid geometric
// figure ... at the precise time when the line of verse is conceived". Clark held that each verse has its own
// figure and each figure its verse; here the figure is drawn from the verse number, so the bond holds. The
// pattern itself (six mirrors, coloured glass) is ours: no description of Clark's figures survives.

import { mulberry32 } from "./machine.js";

const GLASS = ["#a3262a", "#c8902f", "#2c5d8f", "#2f7a5a", "#6d3d82", "#e8dcc0", "#b4542a", "#1f7b8a"];

// Shards in one 30° wedge, from the seed; then 12 reflections.
function shards(seed) {
  const r = mulberry32(seed * 2654435761);
  return Array.from({ length: 13 }, () => {
    const kind = r() < 0.45 ? "tri" : r() < 0.6 ? "dot" : "quad";
    const d = 0.12 + r() * 0.82, a = r() * Math.PI / 6, s = 0.05 + r() * 0.16;
    return { kind, d, a, s, rot: r() * Math.PI, color: GLASS[Math.floor(r() * GLASS.length)], alpha: 0.55 + r() * 0.4 };
  });
}

export function drawKaleido(canvas, seed, turn = 0) {
  const ctx = canvas.getContext("2d");
  const w = canvas.width, R = w / 2;
  ctx.save();
  ctx.clearRect(0, 0, w, w);
  ctx.beginPath(); ctx.arc(R, R, R - 1, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = "#0e0b09"; ctx.fillRect(0, 0, w, w);
  ctx.translate(R, R);
  const list = shards(seed);
  for (let m = 0; m < 12; m++) {
    ctx.save();
    ctx.rotate((Math.floor(m / 2) * Math.PI) / 3 + turn);
    if (m % 2) ctx.scale(1, -1);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, 0, Math.PI / 6); ctx.closePath(); ctx.clip();
    ctx.globalCompositeOperation = "lighter";
    for (const s of list) {
      const x = Math.cos(s.a) * s.d * R, y = Math.sin(s.a) * s.d * R, z = s.s * R;
      ctx.save(); ctx.translate(x, y); ctx.rotate(s.rot);
      ctx.globalAlpha = s.alpha; ctx.fillStyle = s.color;
      ctx.beginPath();
      if (s.kind === "dot") ctx.arc(0, 0, z * 0.6, 0, Math.PI * 2);
      else if (s.kind === "tri") { ctx.moveTo(0, -z); ctx.lineTo(z * 0.9, z * 0.6); ctx.lineTo(-z * 0.9, z * 0.6); }
      else { ctx.moveTo(0, -z); ctx.lineTo(z * 0.5, 0); ctx.lineTo(0, z); ctx.lineTo(-z * 0.5, 0); }
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();
  // the bronze ring of the eyepiece
  ctx.save();
  ctx.lineWidth = 6; ctx.strokeStyle = "rgba(176,121,60,.9)";
  ctx.beginPath(); ctx.arc(R, R, R - 3, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
