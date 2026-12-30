"use client";

import { useEffect, useRef } from "react";

const TIME_CURVE: [number, number][] = [
  [0, 0],
  [0.5, 0.9],
  [1.4, 4.75],
  [2.1, 5.2],
  [2.9, 6.95],
  [3.6, 7.9],
  [4.2, 10.7],
  [4.6, 11.25],
  [5.25, 14.2],
  [6, 15],
];

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a: number, b: number, k: number): number {
  return a + (b - a) * k;
}

function seg(s: number, a: number, b: number): number {
  if (b === a) return s >= b ? 1 : 0;
  return clamp((s - a) / (b - a), 0, 1);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const k = seg(x, edge0, edge1);
  return k * k * (3 - 2 * k);
}

function easeOutCubic(k: number): number {
  const r = 1 - k;
  return 1 - r * r * r;
}

function mixHex(hexA: string, hexB: string, t: number): string {
  const k = clamp(t, 0, 1);
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, k));
  const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, k));
  const bl = Math.round(lerp(a & 255, b & 255, k));
  return `rgb(${r},${g},${bl})`;
}

function makeMonotoneHermite(pts: [number, number][]) {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }
  return (x: number): number => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] +
      (t3 - 2 * t2 + t) * h * m[i] +
      (-2 * t3 + 3 * t2) * ys[i + 1] +
      (t3 - t2) * h * m[i + 1]
    );
  };
}

const timeAt = makeMonotoneHermite(TIME_CURVE);

interface OverlaySpec {
  id: string;
  inFrom: number;
  inTo: number;
  outFrom: number;
  outTo: number;
}

const OVERLAYS: OverlaySpec[] = [
  { id: "s0", inFrom: -1, inTo: -0.5, outFrom: 0.3, outTo: 0.55 },
  { id: "s1", inFrom: 1.4, inTo: 1.65, outFrom: 2.05, outTo: 2.25 },
  { id: "s2", inFrom: 2.85, inTo: 3.1, outFrom: 3.55, outTo: 3.75 },
  { id: "s3", inFrom: 4.2, inTo: 4.32, outFrom: 4.55, outTo: 4.68 },
  { id: "s4", inFrom: 5.15, inTo: 5.5, outFrom: 9, outTo: 10 },
];

/* -------------------------------------------------------------------------- */
/* Procedural Kite Film Drawing Primitives (60fps, zero external media)       */
/* -------------------------------------------------------------------------- */

function drawSoftCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  color: string,
  alpha: number
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(-110, 20);
  ctx.bezierCurveTo(-115, -10, -82, -26, -54, -18);
  ctx.bezierCurveTo(-40, -52, 8, -56, 30, -28);
  ctx.bezierCurveTo(60, -40, 102, -22, 106, 8);
  ctx.bezierCurveTo(126, 10, 126, 26, 102, 26);
  ctx.lineTo(-96, 26);
  ctx.bezierCurveTo(-114, 26, -118, 22, -110, 20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawWindLines(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  color: string,
  alpha: number
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const phase = (t * 0.22 + i * 0.19) % 1;
    const x0 = lerp(-0.15 * W, W * 1.1, phase);
    const y0 = H * (0.18 + (i % 4) * 0.13 + Math.sin(t + i) * 0.015);
    const len = W * (0.09 + (i % 3) * 0.045);
    ctx.lineWidth = i % 2 === 0 ? 1.8 : 1.1;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(
      x0 + len * 0.5,
      y0 - 12 + Math.sin(t * 2 + i) * 6,
      x0 + len,
      y0 + 3
    );
    ctx.stroke();
  }
  ctx.restore();
}

function drawFlyerSilhouette(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  lean: number,
  armAngle: number,
  color: string,
  alpha: number,
  withReel: boolean
) {
  if (alpha <= 0.01) return { handX: x, handY: y - 40 * scale };
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Subtle shadow oval under feet
  ctx.fillStyle = "rgba(16,13,12,0.16)";
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const hipX = lean * -12;
  const hipY = -36;
  const shoulderX = lean * -22;
  const shoulderY = -66;

  // Back leg & front leg
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.lineTo(hipX - 2, hipY);
  ctx.lineTo(14, 0);
  ctx.stroke();

  // Torso jacket
  ctx.beginPath();
  ctx.moveTo(hipX - 10, hipY + 2);
  ctx.lineTo(shoulderX - 11, shoulderY);
  ctx.lineTo(shoulderX + 11, shoulderY + 3);
  ctx.lineTo(hipX + 10, hipY + 2);
  ctx.closePath();
  ctx.fill();

  // Head
  ctx.beginPath();
  ctx.arc(shoulderX + 2, shoulderY - 12, 9.5, 0, Math.PI * 2);
  ctx.fill();

  // Arms holding reel or dual handles
  const reachX = shoulderX + Math.cos(armAngle) * 32;
  const reachY = shoulderY + Math.sin(armAngle) * 32;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(shoulderX + 4, shoulderY + 5);
  ctx.lineTo(reachX, reachY);
  ctx.stroke();

  if (withReel) {
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(reachX + 2, reachY, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ece0d8";
    ctx.beginPath();
    ctx.arc(reachX + 2, reachY, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  return {
    handX: x + (reachX + (withReel ? 2 : 0)) * scale,
    handY: y + reachY * scale,
  };
}

function drawRibbonTail(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  phase: number,
  color: string,
  width: number,
  windDirX: number
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  const segs = 10;
  for (let i = 1; i <= segs; i++) {
    const k = i / segs;
    const tx = x + windDirX * length * k * 0.68 + Math.sin(phase - k * 5.2) * (10 + k * 24);
    const ty = y + length * k * 0.85 + Math.cos(phase * 0.7 - k * 3.1) * 5 * k;
    ctx.lineTo(tx, ty);
  }
  ctx.stroke();
  ctx.restore();
}

function drawDeltaKite(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  rot: number,
  t: number,
  variant: "hero" | "patchwork" | "distant",
  alpha: number
) {
  if (alpha <= 0.01 || size <= 2) return { towX: cx, towY: cy };

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  // Flowing tails behind sail
  const tailScale = size / 140;
  if (variant !== "distant") {
    drawRibbonTail(ctx, -size * 0.56, size * 0.3, size * 0.92, t * 3.1, "#dfa22e", 5.5 * tailScale, -0.35);
    drawRibbonTail(ctx, 0, size * 0.24, size * 1.18, t * 3.6 + 1.1, "#c8101a", 6.5 * tailScale, -0.32);
    drawRibbonTail(ctx, size * 0.56, size * 0.3, size * 0.88, t * 2.9 + 2.2, "#0a2a9c", 5.2 * tailScale, -0.35);
  } else {
    drawRibbonTail(ctx, 0, size * 0.22, size * 1.0, t * 3.2 + 0.5, "#c8101a", 3 * tailScale, -0.5);
  }

  // Soft elevation shadow
  ctx.save();
  ctx.translate(size * 0.04, size * 0.08);
  ctx.fillStyle = "rgba(16,13,12,0.12)";
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.68);
  ctx.lineTo(-size, size * 0.34);
  ctx.quadraticCurveTo(-size * 0.5, size * 0.19, 0, size * 0.24);
  ctx.quadraticCurveTo(size * 0.5, size * 0.19, size, size * 0.34);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const noseY = -size * 0.68;
  const tipY = size * 0.34;
  const midY = size * 0.22;

  if (variant === "patchwork") {
    // 6-panel world patchwork matching the Ravel world palette
    const panels: [string, [number, number][]][] = [
      ["#0a2a9c", [[0, noseY], [-size, tipY], [-size * 0.58, midY + 4], [-size * 0.35, -size * 0.1]]],
      ["#f5ede6", [[0, noseY], [-size * 0.35, -size * 0.1], [-size * 0.58, midY + 4], [-size * 0.16, midY - 2]]],
      ["#c8101a", [[0, noseY], [-size * 0.16, midY - 2], [0, midY + 2]]],
      ["#ece0d8", [[0, noseY], [0, midY + 2], [size * 0.19, midY - 1], [size * 0.14, -size * 0.34]]],
      ["#dfa22e", [[0, noseY], [size * 0.14, -size * 0.34], [size * 0.19, midY - 1], [size * 0.6, midY + 4]]],
      ["#c8101a", [[0, noseY], [size * 0.6, midY + 4], [size, tipY]]],
    ];
    for (const [color, pts] of panels) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(16,13,12,0.22)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    // White graphic wave accent
    ctx.strokeStyle = "rgba(255,250,246,0.9)";
    ctx.lineWidth = Math.max(2, size * 0.022);
    ctx.beginPath();
    ctx.moveTo(-size * 0.45, -size * 0.02);
    ctx.quadraticCurveTo(0, -size * 0.14, size * 0.48, -size * 0.02);
    ctx.stroke();
  } else {
    // Classic Crimson / Cream / Cobalt Delta
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.moveTo(0, noseY);
    ctx.lineTo(-size, tipY);
    ctx.quadraticCurveTo(-size * 0.56, midY, -size * 0.48, midY + 4);
    ctx.lineTo(0, noseY);
    ctx.fill();

    ctx.fillStyle = "#f7f1eb";
    ctx.beginPath();
    ctx.moveTo(0, noseY);
    ctx.lineTo(-size * 0.48, midY + 4);
    ctx.quadraticCurveTo(-size * 0.16, midY - 6, 0, midY + 2);
    ctx.quadraticCurveTo(size * 0.16, midY - 6, size * 0.48, midY + 4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#0a2a9c";
    ctx.beginPath();
    ctx.moveTo(0, noseY);
    ctx.lineTo(size * 0.48, midY + 4);
    ctx.quadraticCurveTo(size * 0.56, midY, size, tipY);
    ctx.closePath();
    ctx.fill();

    // Ochre center chevron stripe
    ctx.fillStyle = "#dfa22e";
    ctx.beginPath();
    ctx.moveTo(0, noseY + size * 0.15);
    ctx.lineTo(-size * 0.24, midY - 2);
    ctx.lineTo(0, size * 0.06);
    ctx.lineTo(size * 0.24, midY - 2);
    ctx.closePath();
    ctx.fill();
  }

  // Trailing edge trim
  ctx.strokeStyle = "#181413";
  ctx.lineWidth = Math.max(1.8, size * 0.024);
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-size, tipY);
  ctx.quadraticCurveTo(-size * 0.5, midY - 8, 0, midY + 2);
  ctx.quadraticCurveTo(size * 0.5, midY - 8, size, tipY);
  ctx.stroke();

  // Leading-edge Dacron sleeves
  ctx.strokeStyle = "#181413";
  ctx.lineWidth = Math.max(3, size * 0.045);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, noseY);
  ctx.lineTo(-size, tipY);
  ctx.moveTo(0, noseY);
  ctx.lineTo(size, tipY);
  ctx.stroke();

  // Carbon spine & spreader bar
  ctx.strokeStyle = "#221e1c";
  ctx.lineWidth = Math.max(2, size * 0.028);
  ctx.beginPath();
  ctx.moveTo(0, noseY + 4);
  ctx.lineTo(0, midY + 2);
  ctx.moveTo(-size * 0.52, -size * 0.12);
  ctx.lineTo(size * 0.52, -size * 0.12);
  ctx.stroke();

  // Triangular Keel
  ctx.fillStyle = "#dfd0c2";
  ctx.strokeStyle = "#181413";
  ctx.lineWidth = Math.max(1.2, size * 0.014);
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.34);
  ctx.lineTo(0, midY + 2);
  ctx.lineTo(-size * 0.04, size * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bridle metal tow ring
  const localTowX = -size * 0.04;
  const localTowY = size * 0.42;
  ctx.fillStyle = "#ece0d8";
  ctx.strokeStyle = "#c8101a";
  ctx.lineWidth = Math.max(1.6, size * 0.02);
  ctx.beginPath();
  ctx.arc(localTowX, localTowY, Math.max(3, size * 0.036), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  return {
    towX: cx + localTowX * cos - localTowY * sin,
    towY: cy + localTowX * sin + localTowY * cos,
  };
}

function drawStuntKite(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  rot: number,
  t: number,
  alpha: number
) {
  if (alpha <= 0.01 || size <= 2) return { leftTowX: cx, leftTowY: cy, rightTowX: cx, rightTowY: cy };

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  const noseY = -size * 0.62;
  const tipY = size * 0.28;
  const tailY = size * 0.16;

  // Wingtip streamers
  drawRibbonTail(ctx, -size, tipY, size * 0.5, t * 4.2, "#c8101a", Math.max(2, size * 0.026), -0.6);
  drawRibbonTail(ctx, size, tipY, size * 0.5, t * 4.2 + 1.4, "#0a2a9c", Math.max(2, size * 0.026), -0.6);

  // Base cobalt swept wing
  ctx.fillStyle = "#0a2a9c";
  ctx.beginPath();
  ctx.moveTo(0, noseY);
  ctx.lineTo(-size, tipY);
  ctx.quadraticCurveTo(-size * 0.58, size * 0.12, -size * 0.42, size * 0.24);
  ctx.quadraticCurveTo(-size * 0.18, size * 0.06, 0, tailY);
  ctx.quadraticCurveTo(size * 0.18, size * 0.06, size * 0.42, size * 0.24);
  ctx.quadraticCurveTo(size * 0.58, size * 0.12, size, tipY);
  ctx.closePath();
  ctx.fill();

  // Ice-white speed blades
  ctx.fillStyle = "#f8f4ef";
  ctx.beginPath();
  ctx.moveTo(0, noseY);
  ctx.lineTo(-size * 0.36, -size * 0.22);
  ctx.lineTo(-size * 0.46, size * 0.2);
  ctx.lineTo(-size * 0.16, size * 0.12);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, noseY);
  ctx.lineTo(size * 0.36, -size * 0.22);
  ctx.lineTo(size * 0.46, size * 0.2);
  ctx.lineTo(size * 0.16, size * 0.12);
  ctx.closePath();
  ctx.fill();

  // Crimson razor wingtips
  ctx.fillStyle = "#c8101a";
  ctx.beginPath();
  ctx.moveTo(-size * 0.68, -size * 0.01);
  ctx.lineTo(-size, tipY);
  ctx.lineTo(-size * 0.68, size * 0.16);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(size * 0.68, -size * 0.01);
  ctx.lineTo(size, tipY);
  ctx.lineTo(size * 0.68, size * 0.16);
  ctx.closePath();
  ctx.fill();

  // Dynamic red center slash
  ctx.strokeStyle = "#c8101a";
  ctx.lineWidth = Math.max(2.5, size * 0.045);
  ctx.beginPath();
  ctx.moveTo(-size * 0.52, -size * 0.06);
  ctx.quadraticCurveTo(0, -size * 0.18, size * 0.52, -size * 0.06);
  ctx.stroke();

  // Carbon Leading edges & spreaders
  ctx.strokeStyle = "#121012";
  ctx.lineWidth = Math.max(3, size * 0.044);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, noseY);
  ctx.lineTo(-size, tipY);
  ctx.moveTo(0, noseY);
  ctx.lineTo(size, tipY);
  ctx.stroke();

  ctx.lineWidth = Math.max(1.8, size * 0.025);
  ctx.beginPath();
  ctx.moveTo(0, noseY + 4);
  ctx.lineTo(0, tailY);
  ctx.moveTo(-size * 0.62, -size * 0.06);
  ctx.lineTo(0, -size * 0.14);
  ctx.lineTo(size * 0.62, -size * 0.06);
  ctx.stroke();

  // Bridle legs
  const lx = -size * 0.24;
  const ly = size * 0.14;
  const rx = size * 0.24;
  const ry = size * 0.14;
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-size * 0.36, -size * 0.22);
  ctx.lineTo(lx, ly);
  ctx.moveTo(0, -size * 0.14);
  ctx.lineTo(lx, ly);
  ctx.moveTo(size * 0.36, -size * 0.22);
  ctx.lineTo(rx, ry);
  ctx.moveTo(0, -size * 0.14);
  ctx.lineTo(rx, ry);
  ctx.stroke();

  ctx.restore();

  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  return {
    leftTowX: cx + lx * cos - ly * sin,
    leftTowY: cy + lx * sin + ly * cos,
    rightTowX: cx + rx * cos - ry * sin,
    rightTowY: cy + rx * sin + ry * cos,
  };
}

function drawParafoilKite(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  rot: number,
  t: number,
  alpha: number
) {
  if (alpha <= 0.01 || width <= 4) {
    return { leftTowX: cx, leftTowY: cy, rightTowX: cx, rightTowY: cy };
  }

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  const cells = 8;
  const colors = [
    "#0a2a9c",
    "#c8101a",
    "#dfa22e",
    "#f6eee6",
    "#f6eee6",
    "#dfa22e",
    "#c8101a",
    "#0a2a9c",
  ];
  const archH = width * 0.26;
  const cellDepth = width * 0.24;

  // Shadow underneath parafoil canopy
  ctx.fillStyle = "rgba(95,55,0,0.14)";
  ctx.beginPath();
  ctx.ellipse(0, cellDepth * 0.9, width * 0.44, width * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();

  const lx = -width * 0.2;
  const ly = cellDepth * 1.45;
  const rx = width * 0.2;
  const ry = cellDepth * 1.45;

  // Cascading bridle lines
  ctx.strokeStyle = "rgba(16,13,12,0.42)";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  for (let i = 0; i <= cells; i++) {
    const u = i / cells;
    const x = lerp(-width / 2, width / 2, u);
    const y = Math.pow(u - 0.5, 2) * 4 * archH + Math.sin(t * 2.4 + i * 0.6) * 1.5;
    if (i <= 4) {
      ctx.moveTo(x, y + cellDepth * 0.48);
      ctx.lineTo(lx, ly);
    }
    if (i >= 4) {
      ctx.moveTo(x, y + cellDepth * 0.48);
      ctx.lineTo(rx, ry);
    }
  }
  ctx.stroke();

  // Draw 8 puffed ram-air cells
  for (let i = 0; i < cells; i++) {
    const u0 = i / cells;
    const u1 = (i + 1) / cells;
    const x0 = lerp(-width / 2, width / 2, u0);
    const x1 = lerp(-width / 2, width / 2, u1);
    const y0 = Math.pow(u0 - 0.5, 2) * 4 * archH;
    const y1 = Math.pow(u1 - 0.5, 2) * 4 * archH;
    const yMid = Math.min(y0, y1) - 10;

    ctx.fillStyle = colors[i];
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, yMid, x1, y1);
    ctx.lineTo(x1 * 0.94, y1 + cellDepth);
    ctx.quadraticCurveTo((x0 + x1) * 0.47, (y0 + y1) / 2 + cellDepth * 0.85, x0 * 0.94, y0 + cellDepth);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(16,13,12,0.28)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Dark ram-air intake vent mouth
    ctx.fillStyle = "#181210";
    ctx.beginPath();
    ctx.ellipse(
      (x0 + x1) / 2,
      (y0 + y1) / 2 + cellDepth * 0.62,
      (x1 - x0) * 0.34,
      cellDepth * 0.16,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  ctx.restore();

  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  return {
    leftTowX: cx + lx * cos - ly * sin,
    leftTowY: cy + lx * sin + ly * cos,
    rightTowX: cx + rx * cos - ry * sin,
    rightTowY: cy + rx * sin + ry * cos,
  };
}

function drawMacroRipstopScene(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  alpha: number,
  zoomFactor: number
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  // Apply gentle macro camera drift & scale
  const driftX = Math.sin(t * 0.8) * W * 0.012;
  const driftY = Math.cos(t * 0.7) * H * 0.01;
  ctx.translate(W / 2 + driftX, H / 2 + driftY);
  ctx.scale(zoomFactor, zoomFactor);
  ctx.translate(-W / 2, -H / 2);

  // Backlit diagonal sail bands arranged so lower-right quadrant is rich deep cobalt & crimson
  // ensuring crisp >10:1 contrast behind white "Mira." at desktop (left:62%, top:60%) & mobile (left:50%, top:54%)
  const bands: { color: string; highlight: string; pts: [number, number][] }[] = [
    {
      color: "#dfd0c1",
      highlight: "#f7efe8",
      pts: [
        [-W * 0.2, -H * 0.2],
        [W * 0.62, -H * 0.2],
        [W * 0.12, H * 0.62],
        [-W * 0.2, H * 0.72],
      ],
    },
    {
      color: "#c88617",
      highlight: "#f2c65e",
      pts: [
        [W * 0.62, -H * 0.2],
        [W * 1.18, -H * 0.2],
        [W * 0.36, H * 0.56],
        [W * 0.12, H * 0.62],
      ],
    },
    {
      color: "#09268f",
      highlight: "#1a46cc",
      pts: [
        [W * 1.18, -H * 0.2],
        [W * 1.24, H * 0.52],
        [W * 0.26, H * 1.2],
        [-W * 0.2, H * 1.2],
        [-W * 0.2, H * 0.72],
        [W * 0.36, H * 0.56],
      ],
    },
    {
      color: "#8f0b13",
      highlight: "#c8101a",
      pts: [
        [W * 1.24, H * 0.48],
        [W * 1.24, H * 1.2],
        [W * 0.26, H * 1.2],
      ],
    },
  ];

  for (const band of bands) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, band.highlight);
    g.addColorStop(0.55, band.color);
    g.addColorStop(1, band.color);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(band.pts[0][0], band.pts[0][1]);
    for (let i = 1; i < band.pts.length; i++) {
      ctx.lineTo(band.pts[i][0], band.pts[i][1]);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Sunlit subsurface translucent glow from upper-left
  const sunGlow = ctx.createRadialGradient(W * 0.28, H * 0.22, 10, W * 0.28, H * 0.22, W * 0.7);
  sunGlow.addColorStop(0, "rgba(255,250,236,0.28)");
  sunGlow.addColorStop(1, "rgba(255,250,236,0)");
  ctx.fillStyle = sunGlow;
  ctx.fillRect(-W * 0.2, -H * 0.2, W * 1.4, H * 1.4);

  // Architectural micro-ripstop grid weave lines rotated along sail grain
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(-0.46);
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 1;
  const grid = Math.max(20, Math.round(Math.min(W, H) * 0.032));
  const span = Math.max(W, H) * 1.5;
  ctx.beginPath();
  for (let gx = -span; gx <= span; gx += grid) {
    ctx.moveTo(gx, -span);
    ctx.lineTo(gx, span);
  }
  for (let gy = -span; gy <= span; gy += grid) {
    ctx.moveTo(-span, gy);
    ctx.lineTo(span, gy);
  }
  ctx.stroke();
  ctx.restore();

  // Double-stitched seam edges
  ctx.strokeStyle = "rgba(16,13,12,0.45)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W * 0.62, -H * 0.2);
  ctx.lineTo(W * 0.12, H * 0.62);
  ctx.moveTo(W * 1.18, -H * 0.2);
  ctx.lineTo(W * 0.36, H * 0.56);
  ctx.lineTo(-W * 0.2, H * 0.72);
  ctx.moveTo(W * 1.24, H * 0.48);
  ctx.lineTo(W * 0.26, H * 1.2);
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = "rgba(255,248,240,0.42)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(W * 0.62 + 8, -H * 0.2);
  ctx.lineTo(W * 0.12 + 8, H * 0.62);
  ctx.moveTo(W * 1.18 + 8, -H * 0.2);
  ctx.lineTo(W * 0.36 + 8, H * 0.56);
  ctx.moveTo(W * 1.24, H * 0.48 + 9);
  ctx.lineTo(W * 0.26, H * 1.2 + 9);
  ctx.stroke();
  ctx.restore();

  // Diagonal matte carbon-fiber spar inside black Dacron reinforcement sleeve
  const sparX0 = W * 0.14;
  const sparY0 = -H * 0.18;
  const sparX1 = W * 0.56;
  const sparY1 = H * 1.18;
  ctx.strokeStyle = "#141110";
  ctx.lineWidth = Math.max(22, Math.min(W, H) * 0.045);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(sparX0, sparY0);
  ctx.lineTo(sparX1, sparY1);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = Math.max(3, Math.min(W, H) * 0.006);
  ctx.beginPath();
  ctx.moveTo(sparX0 + 6, sparY0);
  ctx.lineTo(sparX1 + 6, sparY1);
  ctx.stroke();

  // Bridle stainless metal tow ring + taut crimson flight line
  const ringX = W * 0.35;
  const ringY = H * 0.5;
  ctx.strokeStyle = "#c8101a";
  ctx.lineWidth = Math.max(5, Math.min(W, H) * 0.009);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(ringX, ringY);
  ctx.quadraticCurveTo(W * 0.62, H * 0.38, W * 1.12, H * 0.86);
  ctx.stroke();

  ctx.fillStyle = "#ece0d8";
  ctx.strokeStyle = "#181413";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(ringX, ringY, Math.max(15, Math.min(W, H) * 0.028), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#c8101a";
  ctx.beginPath();
  ctx.arc(ringX, ringY, Math.max(6, Math.min(W, H) * 0.011), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function renderKiteFilm(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  isMobile: boolean
) {
  // Act blend weights across the 15-second continuous single-shot timeline
  const wSea = smoothstep(1.3, 3.6, t) * (1 - smoothstep(5.4, 6.7, t));
  const wDunes = smoothstep(5.4, 6.8, t) * (1 - smoothstep(8.2, 9.6, t));
  const wMacro = smoothstep(8.2, 9.9, t) * (1 - smoothstep(11.6, 13.0, t));
  const wFinale = smoothstep(11.6, 13.4, t);
  const wHills = clamp(1 - smoothstep(1.5, 3.4, t), 0, 1);

  // 1. Continuous sky colour morph matching Ravel paper / cobalt / champagne palette
  let skyTop = "#e9dfd7";
  let skyBot = "#f5ede6";
  if (wSea > 0) {
    skyTop = mixHex(skyTop, "#e7ecf5", wSea);
    skyBot = mixHex(skyBot, "#dce5f2", wSea);
  }
  if (wDunes > 0) {
    skyTop = mixHex(skyTop, "#f1e5d3", wDunes);
    skyBot = mixHex(skyBot, "#f3dba8", wDunes);
  }
  if (wFinale > 0) {
    skyTop = mixHex(skyTop, "#eae0d8", wFinale);
    skyBot = mixHex(skyBot, "#f4ebe3", wFinale);
  }
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
  skyGrad.addColorStop(0, skyTop);
  skyGrad.addColorStop(0.58, skyBot);
  skyGrad.addColorStop(1, mixHex(skyBot, "#dfd0c2", 0.6));
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle ambient sun disk behind distant clouds
  const sunX = isMobile ? W * 0.78 : lerp(W * 0.82, W * 0.22, smoothstep(1.5, 8.0, t));
  const sunY = isMobile ? H * 0.44 : H * 0.22;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, Math.min(W, H) * 0.34);
  sunGrad.addColorStop(0, "rgba(255,250,240,0.68)");
  sunGrad.addColorStop(1, "rgba(255,250,240,0)");
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, W, H);

  // Drifting editorial clouds
  const cloudDrift = t * (isMobile ? 16 : 30);
  drawSoftCloud(ctx, ((W * 0.18 - cloudDrift) % (W + 300) + (W + 300)) % (W + 300) - 150, H * (isMobile ? 0.39 : 0.24), isMobile ? 0.72 : 1.05, "#ffffff", 0.56 * (1 - wMacro));
  drawSoftCloud(ctx, ((W * 0.68 - cloudDrift * 0.7) % (W + 340) + (W + 340)) % (W + 340) - 170, H * (isMobile ? 0.48 : 0.18), isMobile ? 0.62 : 0.9, "#fff9f4", 0.52 * (1 - wMacro));
  drawSoftCloud(ctx, ((W * 0.92 - cloudDrift * 1.1) % (W + 280) + (W + 280)) % (W + 280) - 140, H * (isMobile ? 0.54 : 0.32), isMobile ? 0.58 : 0.82, "#ffffff", 0.45 * (1 - wMacro));

  // Wind streamlines
  drawWindLines(
    ctx,
    W,
    H,
    t,
    wSea > 0.4 ? "#0a2a9c" : wDunes > 0.4 ? "#7a4a00" : "#8b796b",
    0.16 * (1 - wMacro)
  );

  /* ------------------------- ACT I: Cream Hills & Delta -------------------- */
  if (wHills > 0.01) {
    ctx.save();
    ctx.globalAlpha = wHills;
    const baseH = isMobile ? H * 0.74 : H * 0.68;

    // Distant ridge
    ctx.fillStyle = "#dfd0c3";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, baseH - 22);
    ctx.bezierCurveTo(W * 0.28, baseH - 76, W * 0.58, baseH + 14, W, baseH - 42);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Mid cream hill
    ctx.fillStyle = "#cfbaa7";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, baseH + 28);
    ctx.bezierCurveTo(W * 0.32, baseH - 26, W * 0.64, baseH + 62, W, baseH + 12);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Foreground warm hill with coastal grass contour
    const fgTop = baseH + (isMobile ? 54 : 74);
    ctx.fillStyle = "#b89f8a";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, fgTop);
    ctx.bezierCurveTo(W * 0.26, fgTop - 52, W * 0.62, fgTop + 44, W, fgTop - 16);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Swaying coastal grass tufts
    ctx.strokeStyle = "#8a715c";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    for (let i = 0; i < 24; i++) {
      const gx = (i / 23) * W;
      const gy = fgTop - Math.sin((i / 23) * Math.PI * 1.6) * 20 + 18;
      const sway = Math.sin(t * 2.5 + i * 0.8) * 6;
      ctx.beginPath();
      ctx.moveTo(gx, gy + 10);
      ctx.quadraticCurveTo(gx + sway * 0.5, gy - 4, gx + sway, gy - 14);
      ctx.stroke();
    }

    // Flyer silhouette launching hero Delta kite
    const flyerX = isMobile ? W * 0.22 : W * 0.24;
    const flyerY = isMobile ? fgTop - 8 : fgTop - 10;
    const hand = drawFlyerSilhouette(
      ctx,
      flyerX,
      flyerY,
      isMobile ? 0.72 : 1.02,
      0.35,
      -0.68,
      "#1c1715",
      wHills,
      true
    );

    // Hero Delta kite flying cleanly on right-center (keeps top-left headline unobstructed)
    const kiteProgress = smoothstep(0.0, 2.2, t);
    const kx = isMobile
      ? lerp(W * 0.58, W * 0.88, kiteProgress * 0.7)
      : lerp(W * 0.67, W * 0.92, kiteProgress * 0.65);
    const ky = isMobile
      ? H * 0.63 + Math.sin(t * 2.1) * 10
      : H * 0.43 + Math.sin(t * 2.0) * 14 - kiteProgress * H * 0.08;
    const kSize = isMobile ? Math.min(W * 0.26, 130) : clamp(W * 0.145, 110, 210);
    const tow = drawDeltaKite(
      ctx,
      kx,
      ky,
      kSize,
      -0.14 + Math.sin(t * 1.7) * 0.06,
      t,
      "hero",
      wHills
    );

    // Signature taut crimson flight line from reel to kite tow ring
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = isMobile ? 3.2 : 4.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hand.handX, hand.handY);
    ctx.quadraticCurveTo(
      lerp(hand.handX, tow.towX, 0.45),
      lerp(hand.handY, tow.towY, 0.68) + 28,
      tow.towX,
      tow.towY
    );
    ctx.stroke();

    ctx.restore();
  }

  /* ---------------------- ACT II: Cobalt Sea & Stunt Kite ------------------ */
  if (wSea > 0.01) {
    ctx.save();
    ctx.globalAlpha = wSea;
    const seaHorizon = isMobile ? H * 0.76 : H * 0.66;

    // 3 rolling deep cobalt wave bands
    const waveLayers: [string, number, number, number][] = [
      ["#204ecc", seaHorizon, 18, 1.3],
      ["#1137b3", seaHorizon + (isMobile ? 28 : 48), 24, 1.85],
      ["#0a2a9c", seaHorizon + (isMobile ? 62 : 104), 28, 2.3],
    ];
    for (let li = 0; li < waveLayers.length; li++) {
      const [col, baseY, amp, speed] = waveLayers[li];
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W + 24; x += 24) {
        const wy =
          baseY +
          Math.sin(x * 0.008 + t * speed + li * 1.5) * amp +
          Math.cos(x * 0.019 - t * speed * 0.7) * (amp * 0.35);
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // White spray foam crests on mid/front waves
      if (li > 0) {
        ctx.strokeStyle = "rgba(255,255,255,0.42)";
        ctx.lineWidth = li === 2 ? 3 : 2;
        ctx.beginPath();
        for (let x = 0; x <= W + 24; x += 24) {
          const wy =
            baseY +
            Math.sin(x * 0.008 + t * speed + li * 1.5) * amp +
            Math.cos(x * 0.019 - t * speed * 0.7) * (amp * 0.35);
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
    }

    // Coastal pilot silhouette on left jetty/crest
    const pilotX = isMobile ? W * 0.16 : W * 0.16;
    const pilotY = isMobile ? seaHorizon + 42 : seaHorizon + 58;
    const hand = drawFlyerSilhouette(
      ctx,
      pilotX,
      pilotY,
      isMobile ? 0.68 : 0.96,
      -0.45,
      -0.82,
      "#07174d",
      wSea,
      false
    );

    // Figure-eight ribbon trajectory cue
    const kiteX = isMobile
      ? W * 0.48 + Math.sin(t * 1.2) * 18
      : W * 0.27 + Math.sin((t - 4.8) * 1.1) * 28;
    const kiteY = isMobile
      ? H * 0.62 + Math.cos(t * 1.4) * 8
      : H * 0.42 + Math.sin((t - 4.8) * 2.2) * 14;

    ctx.save();
    ctx.strokeStyle = "rgba(200,16,26,0.34)";
    ctx.lineWidth = 2.4;
    ctx.setLineDash([7, 10]);
    ctx.beginPath();
    ctx.ellipse(kiteX + (isMobile ? 4 : 18), kiteY + 12, isMobile ? 76 : 128, isMobile ? 34 : 52, -0.18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Cobalt Dual-Line Stunt Kite positioned on the LEFT (keeping desktop "Brisa." at left:45% clean!)
    const stuntSize = isMobile ? Math.min(W * 0.28, 138) : clamp(W * 0.155, 118, 224);
    const tow = drawStuntKite(
      ctx,
      kiteX,
      kiteY,
      stuntSize,
      0.16 + Math.sin(t * 1.8) * 0.09,
      t,
      wSea
    );

    // Dual Dyneema lines + signature crimson thread sweep
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hand.handX - 3, hand.handY);
    ctx.lineTo(tow.leftTowX, tow.leftTowY);
    ctx.moveTo(hand.handX + 3, hand.handY);
    ctx.lineTo(tow.rightTowX, tow.rightTowY);
    ctx.stroke();

    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = isMobile ? 3.2 : 4.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, H * 0.56);
    ctx.bezierCurveTo(W * 0.12, H * 0.5, W * 0.18, H * 0.44, tow.leftTowX, tow.leftTowY);
    ctx.bezierCurveTo(W * 0.42, H * 0.64, W * 0.72, H * 0.78, W, H * 0.68);
    ctx.stroke();

    ctx.restore();
  }

  /* ---------------------- ACT III: Ochre Dunes & Parafoil ------------------ */
  if (wDunes > 0.01) {
    ctx.save();
    ctx.globalAlpha = wDunes;
    const duneBase = isMobile ? H * 0.74 : H * 0.62;

    // Distant golden dune ridge
    ctx.fillStyle = "#f2d684";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, duneBase + 22);
    ctx.bezierCurveTo(W * 0.34, duneBase - 42, W * 0.66, duneBase + 52, W, duneBase - 18);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Sculpted mid ochre dune with lit crest & crisp shadow face
    ctx.fillStyle = "#d99d2a";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, duneBase + 66);
    ctx.bezierCurveTo(W * 0.28, duneBase - 6, W * 0.56, duneBase + 92, W, duneBase + 16);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Deep ochre shadow ridge
    ctx.fillStyle = "#9d6204";
    ctx.beginPath();
    ctx.moveTo(W * 0.42, H);
    ctx.bezierCurveTo(W * 0.58, duneBase + 72, W * 0.76, duneBase + 56, W, duneBase + 22);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Foreground warm sand slope
    ctx.fillStyle = "#e6be60";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, duneBase + (isMobile ? 96 : 138));
    ctx.bezierCurveTo(W * 0.36, duneBase + 72, W * 0.72, duneBase + 164, W, duneBase + 114);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Flyer silhouette bracing against traction wind
    const riderX = isMobile ? W * 0.26 : W * 0.42;
    const riderY = isMobile ? duneBase + 96 : duneBase + 118;
    const hand = drawFlyerSilhouette(
      ctx,
      riderX,
      riderY,
      isMobile ? 0.7 : 1.0,
      0.72,
      -0.46,
      "#4f2f00",
      wDunes,
      false
    );

    // 8-Cell Ram-Air Traction Parafoil billowing cleanly on right sky
    const foilX = isMobile ? W * 0.56 : W * 0.69 + Math.sin(t * 1.4) * 16;
    const foilY = isMobile ? H * 0.63 : H * 0.42 + Math.cos(t * 1.6) * 10;
    const foilW = isMobile ? Math.min(W * 0.52, 230) : clamp(W * 0.28, 220, 390);
    const tow = drawParafoilKite(
      ctx,
      foilX,
      foilY,
      foilW,
      -0.12 + Math.sin(t * 1.3) * 0.04,
      t,
      wDunes
    );

    // Traction lines & sweeping crimson signature trail
    ctx.strokeStyle = "rgba(79,47,0,0.62)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(hand.handX, hand.handY - 3);
    ctx.lineTo(tow.leftTowX, tow.leftTowY);
    ctx.moveTo(hand.handX + 4, hand.handY + 2);
    ctx.lineTo(tow.rightTowX, tow.rightTowY);
    ctx.stroke();

    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = isMobile ? 3.2 : 4.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, H * 0.68);
    ctx.bezierCurveTo(W * 0.24, H * 0.58, W * 0.46, H * 0.46, tow.leftTowX, tow.leftTowY);
    ctx.bezierCurveTo(W * 0.78, H * 0.54, W * 0.9, H * 0.64, W, H * 0.52);
    ctx.stroke();

    ctx.restore();
  }

  /* ------------------- ACT IV: Macro Ripstop Sail Close-up ----------------- */
  if (wMacro > 0.01) {
    const zoomFactor = lerp(1.06, 1.0, smoothstep(8.4, 11.1, t));
    drawMacroRipstopScene(ctx, W, H, t, wMacro, zoomFactor);
  }

  /* -------------------- ACT V: Panoramic "Un solo cielo." ------------------ */
  if (wFinale > 0.01) {
    ctx.save();
    ctx.globalAlpha = wFinale;

    const horizonY = isMobile ? H * 0.85 : H * 0.77;

    // Unified horizon uniting all 3 Ravel worlds: cream hills (left), cobalt bay (center), golden dunes (right)
    // Cream hills left
    ctx.fillStyle = "#d9c6b5";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, horizonY - 26);
    ctx.bezierCurveTo(W * 0.16, horizonY - 54, W * 0.28, horizonY - 6, W * 0.44, horizonY + 18);
    ctx.lineTo(W * 0.44, H);
    ctx.closePath();
    ctx.fill();

    // Cobalt bay center
    ctx.fillStyle = "#0a2a9c";
    ctx.beginPath();
    ctx.moveTo(W * 0.22, H);
    ctx.lineTo(W * 0.26, horizonY + 6);
    ctx.quadraticCurveTo(W * 0.52, horizonY - 12, W * 0.76, horizonY + 10);
    ctx.lineTo(W * 0.78, H);
    ctx.closePath();
    ctx.fill();
    // Subtle wave highlights
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W * 0.34, horizonY + 26);
    ctx.quadraticCurveTo(W * 0.48, horizonY + 18, W * 0.62, horizonY + 28);
    ctx.stroke();

    // Golden dunes right
    ctx.fillStyle = "#dfa22e";
    ctx.beginPath();
    ctx.moveTo(W * 0.56, H);
    ctx.bezierCurveTo(W * 0.66, horizonY - 16, W * 0.84, horizonY - 48, W, horizonY - 20);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#b3740d";
    ctx.beginPath();
    ctx.moveTo(W * 0.68, H);
    ctx.bezierCurveTo(W * 0.78, horizonY + 8, W * 0.9, horizonY + 14, W, horizonY + 2);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Supporting formation of kites in harmonious coastal festival sky
    const stuntDistX = isMobile ? W * 0.19 : W * 0.18;
    const stuntDistY = isMobile ? H * 0.66 : H * 0.54 + Math.sin(t * 1.9) * 8;
    drawStuntKite(
      ctx,
      stuntDistX,
      stuntDistY,
      isMobile ? 42 : clamp(W * 0.056, 48, 86),
      0.22 + Math.sin(t * 2.1) * 0.06,
      t,
      wFinale * 0.92
    );

    const foilDistX = isMobile ? W * 0.83 : W * 0.82;
    const foilDistY = isMobile ? H * 0.67 : H * 0.52 + Math.cos(t * 1.5) * 8;
    drawParafoilKite(
      ctx,
      foilDistX,
      foilDistY,
      isMobile ? 76 : clamp(W * 0.11, 90, 160),
      -0.15 + Math.cos(t * 1.4) * 0.04,
      t,
      wFinale * 0.92
    );

    // Distant small delta accent
    drawDeltaKite(
      ctx,
      isMobile ? W * 0.76 : W * 0.72,
      isMobile ? H * 0.58 : H * 0.36 + Math.sin(t * 1.3) * 5,
      isMobile ? 22 : 34,
      -0.12,
      t + 1.2,
      "distant",
      wFinale * 0.7
    );

    // HERO Grand Patchwork Delta Kite centered BETWEEN "Un solo" (left) and "cielo." (right)
    // Pull-back scale zooms smoothly down from close-up into crisp framing
    const pullK = smoothstep(11.6, 14.1, t);
    const heroX = isMobile ? W * 0.51 : W * 0.5;
    const heroY = isMobile
      ? H * 0.71 + Math.sin(t * 1.6) * 6
      : H * 0.43 + Math.sin(t * 1.5) * 10;
    const baseHeroSize = isMobile ? Math.min(W * 0.28, 128) : clamp(W * 0.165, 132, 232);
    const heroSize = lerp(baseHeroSize * 1.85, baseHeroSize, pullK);
    const heroTow = drawDeltaKite(
      ctx,
      heroX,
      heroY,
      heroSize,
      -0.05 + Math.sin(t * 1.2) * 0.035,
      t,
      "patchwork",
      wFinale
    );

    // Seamless red flight-line handoff into the right-edge rail / section#knits svg#yarn start!
    const exitX = isMobile ? W - 9 : W - 26;
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = Math.max(5, W * 0.0065);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(heroTow.towX, heroTow.towY);
    ctx.bezierCurveTo(
      heroTow.towX + (exitX - heroTow.towX) * 0.16,
      heroTow.towY + (H - heroTow.towY) * 0.56,
      exitX,
      lerp(heroTow.towY, H, 0.45),
      exitX,
      H + 4
    );
    ctx.stroke();

    ctx.restore();
  }
}

export default function RavelKiteScrollFilm() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<HTMLDivElement>(null);
  const s0Ref = useRef<HTMLDivElement>(null);
  const s1Ref = useRef<HTMLDivElement>(null);
  const s2Ref = useRef<HTMLDivElement>(null);
  const s3Ref = useRef<HTMLDivElement>(null);
  const s4Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const rail = railRef.current;
    const ball = ballRef.current;
    if (!section || !stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const overlayRefs = [s0Ref.current, s1Ref.current, s2Ref.current, s3Ref.current, s4Ref.current];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dirty = true;
    let disposed = false;
    let rafId = 0;
    let currentS = -1;
    let smoothedS = 0;
    let lastTs = performance.now();
    let stageHeight = stage.clientHeight || window.innerHeight;
    let canvasW = stage.clientWidth || window.innerWidth;
    let canvasH = stage.clientHeight || window.innerHeight;
    let isMobileMode = window.innerWidth <= 760 || window.innerHeight > window.innerWidth;

    const layout = () => {
      stageHeight = stage.clientHeight || window.innerHeight;
      isMobileMode = window.innerWidth <= 760 || window.innerHeight > window.innerWidth;
      const maxDpr = isMobileMode ? 2 : 1.5;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvasW = stage.clientWidth || window.innerWidth;
      canvasH = stageHeight;
      canvas.width = Math.round(canvasW * dpr);
      canvas.height = Math.round(canvasH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dirty = true;
    };

    const updateOverlays = (s: number) => {
      for (let i = 0; i < OVERLAYS.length; i++) {
        const spec = OVERLAYS[i];
        const el = overlayRefs[i];
        if (!el) continue;
        const visible = s >= spec.inFrom && s <= spec.outTo;
        if (!visible && i !== 0 && i !== 4) {
          el.style.opacity = "0";
          el.style.visibility = "hidden";
          continue;
        }
        if (i === 0 && s > spec.outTo) {
          el.style.opacity = "0";
          el.style.visibility = "hidden";
          continue;
        }
        if (i === 4 && s < spec.inFrom) {
          el.style.opacity = "0";
          el.style.visibility = "hidden";
          continue;
        }
        el.style.opacity = "1";
        el.style.visibility = "visible";

        const lines = el.querySelectorAll<HTMLElement>(".ln > span");
        const spanDur = spec.inTo - spec.inFrom;
        lines.forEach((span, idx) => {
          if (reducedMotion) {
            span.style.transform = "translateY(0%)";
            return;
          }
          const gap = spanDur * 0.18 * idx;
          const a = easeOutCubic(seg(s, spec.inFrom + gap, spec.inTo + gap));
          const b = seg(s, spec.outFrom, spec.outTo);
          const pct = (1 - a - b * b) * 112;
          span.style.transform = `translateY(${pct.toFixed(2)}%)`;
        });

        const fades = el.querySelectorAll<HTMLElement>("[data-fade]");
        const aFade = reducedMotion ? 1 : easeOutCubic(seg(s, spec.inFrom, spec.inTo));
        const bFade = reducedMotion ? 0 : seg(s, spec.outFrom, spec.outTo);
        fades.forEach((f) => {
          f.style.opacity = `${(aFade * (1 - bFade)).toFixed(3)}`;
        });
      }
    };

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min((now - lastTs) / 1000, 0.1);
      lastTs = now;

      const rectTop = section.getBoundingClientRect().top;
      const scrolled = Math.max(0, -rectTop);
      const goal = clamp(scrolled / Math.max(stageHeight, 1), 0, 8);

      if (reducedMotion) {
        smoothedS = goal;
      } else {
        const diff = goal - smoothedS;
        if (Math.abs(diff) < 0.0003) {
          smoothedS = goal;
        } else {
          smoothedS += diff * (1 - Math.exp(-dt / 0.1));
        }
      }

      if (smoothedS <= 7.1 || dirty) {
        if (Math.abs(smoothedS - currentS) > 0.0002 || dirty) {
          currentS = smoothedS;
          dirty = false;

          if (reducedMotion) {
            const stTime =
              currentS < 0.9
                ? 0.2
                : currentS < 2.5
                ? 5.0
                : currentS < 4
                ? 7.4
                : currentS < 5
                ? 11.0
                : 14.6;
            renderKiteFilm(ctx, canvasW, canvasH, stTime, isMobileMode);
          } else {
            const t = timeAt(clamp(currentS, 0, 6));
            renderKiteFilm(ctx, canvasW, canvasH, t, isMobileMode);
          }

          updateOverlays(currentS);
        }
      }

      if (rail && ball) {
        const p = clamp(smoothedS / 6, 0, 1);
        const railH = rail.clientHeight || 220;
        ball.style.transform = `translateY(${(p * railH).toFixed(1)}px) rotate(${(p * 900).toFixed(1)}deg)`;
        if (smoothedS > 6.3) {
          rail.classList.add("is-hidden");
        } else {
          rail.classList.remove("is-hidden");
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handleInPageClick = (ev: MouseEvent) => {
      const a = (ev.target as HTMLElement | null)?.closest?.("a[href^='#']") as HTMLAnchorElement | null;
      if (!a) return;
      const hash = a.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.querySelector(hash);
      if (!target) return;
      ev.preventDefault();
      const dist = Math.abs(target.getBoundingClientRect().top);
      const instant = dist > window.innerHeight * 3;
      const isRow = target.classList.contains("ravel-row");
      target.scrollIntoView({
        behavior: instant ? "auto" : "smooth",
        block: isRow ? "center" : "start",
      });
      window.history.replaceState(null, "", hash);
    };

    layout();
    renderKiteFilm(ctx, canvasW, canvasH, 0.2, isMobileMode);
    updateOverlays(0);
    window.addEventListener("resize", layout);
    window.addEventListener("load", layout);
    document.addEventListener("click", handleInPageClick);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", layout);
      window.removeEventListener("load", layout);
      document.removeEventListener("click", handleInPageClick);
    };
  }, []);

  return (
    <>
      <div
        ref={railRef}
        className="ravel-rail"
        aria-hidden="true"
      >
        <div className="ravel-rail-line" />
        <div ref={ballRef} className="ravel-rail-ball">
          {/* Crisp red kite winder reel unspooling the flight line */}
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
            <circle cx="12" cy="12" r="10.5" fill="#c8101a" />
            <circle cx="12" cy="12" r="7.5" stroke="#7d070d" strokeWidth="1.6" />
            <path d="M12 4.8V8.2M12 15.8V19.2M4.8 12H8.2M15.8 12H19.2" stroke="#ece0d8" strokeWidth="1.9" strokeLinecap="round" />
            <circle cx="12" cy="12" r="3" fill="#ece0d8" stroke="#7d070d" strokeWidth="1.1" />
          </svg>
        </div>
      </div>

      <div id="top" ref={sectionRef} className="ravel-film-section">
        <div ref={stageRef} className="ravel-stage">
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Recorrido visual interactivo de cometas delta, acrobáticas de dos líneas y parafoils de tracción volando sobre colinas, mar cobalto y dunas doradas unidas por una línea roja de vuelo"
          />

          <div ref={s0Ref} className="say" id="s0">
            <div className="say-s0">
              <h1>
                <span className="ln"><span>Todo empieza con</span></span>
                <span className="ln"><span>una sola línea.</span></span>
              </h1>
              <p className="sub">
                <span className="ln"><span>Cometas recreativas, acrobáticas y de tracción.</span></span>
              </p>
            </div>
          </div>

          <div ref={s1Ref} className="say" id="s1">
            <div className="say-s1">
              <h2 className="say-big" style={{ color: "var(--cobalt)" }}>
                <span className="ln"><span>Brisa.</span></span>
              </h2>
              <p className="sub">
                <span className="ln"><span>Estabilidad real desde 8 km/h.</span></span>
              </p>
              <a href="#recomendador" className="more" data-fade="">
                Abrir recomendador
              </a>
            </div>
          </div>

          <div ref={s2Ref} className="say" id="s2">
            <div className="say-s2">
              <h2 className="say-big" style={{ color: "var(--ochre)" }}>
                <span className="ln"><span>Viento.</span></span>
              </h2>
              <p className="sub">
                <span className="ln"><span>Dos y cuatro hilos para dominar el cielo.</span></span>
              </p>
            </div>
          </div>

          <div ref={s3Ref} className="say" id="s3">
            <div className="say-s3">
              <p className="wait-word">
                <span className="ln"><span>Mira.</span></span>
              </p>
            </div>
          </div>

          <div ref={s4Ref} className="say" id="s4">
            <h2 className="say-s4-title">
              <span className="ln"><span>Un solo</span></span>
              <span className="ln"><span>cielo.</span></span>
            </h2>
            <p className="sub say-s4-sub">
              <span className="ln"><span>De tu primera delta familiar al vuelo acrobático.</span></span>
            </p>
            <a href="#world" className="btn say-s4-cta" data-fade="">
              Explorar cometas
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
