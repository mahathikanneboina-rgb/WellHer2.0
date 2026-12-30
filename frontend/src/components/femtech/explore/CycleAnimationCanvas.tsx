"use client";

import { useEffect, useRef, useState } from "react";
import { CANVAS_LABELS, type AnimationSceneId, type CanvasLabels } from "./CycleAnimationData";
import type { NarrationLanguage } from "./narration";

interface CycleAnimationCanvasProps {
  sceneId: AnimationSceneId;
  /** Progress inside the active scene from 0 to 1. */
  progress: number;
  /** Global ambient time in seconds for gentle continuous organic breathing/particles. */
  ambientTime: number;
  /** Active display language for short canvas callouts. */
  language: NarrationLanguage;
  ariaLabel: string;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smooth(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Draws the warm blush-cream medical studio backdrop matching WellHer Overview.
 */
function drawBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#FCF6F5");
  bg.addColorStop(0.45, "#F9ECEC");
  bg.addColorStop(1, "#F2DCE2");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.5, h * 0.42, w * 0.04, w * 0.5, h * 0.45, w * 0.6);
  glow.addColorStop(0, "rgba(255, 253, 252, 0.92)");
  glow.addColorStop(0.65, "rgba(255, 253, 252, 0.14)");
  glow.addColorStop(1, "rgba(74, 29, 61, 0.06)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative studio arc rings (very whisper soft)
  ctx.save();
  ctx.strokeStyle = "rgba(180, 128, 148, 0.12)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.46, Math.min(w, h) * 0.42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.46, Math.min(w, h) * 0.34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a realistic shaded uterus + fallopian tubes + cervical canal + dynamic lining.
 */
function drawFullUterus(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  liningThickness: number, // 0.15..1.0
  shedAmount: number, // 0..1
  time: number,
  reveal: number, // 0..1
  showParticles: "none" | "brain-to-ovary" | "ovary-to-uterus" | "progesterone"
) {
  ctx.save();
  ctx.translate(cx, cy);
  const breath = 1 + Math.sin(time * 1.4) * 0.008;
  ctx.scale(scale * breath, scale * breath);
  ctx.globalAlpha = clamp(reveal, 0.05, 1);

  // Ambient soft shadow
  const sh = ctx.createRadialGradient(0, 128, 10, 0, 128, 120);
  sh.addColorStop(0, "rgba(61, 24, 51, 0.16)");
  sh.addColorStop(1, "rgba(61, 24, 51, 0)");
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(0, 128, 115, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fallopian tubes (left & right arching smoothly outward with gently waving fimbriae)
  for (const side of [-1, 1] as const) {
    const wave = Math.sin(time * 2.2 + side) * 3.2;
    ctx.save();
    ctx.lineCap = "round";

    // Tube outer volume shadow
    ctx.strokeStyle = "rgba(128, 52, 74, 0.25)";
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(side * 56, -54);
    ctx.bezierCurveTo(side * 105, -96, side * 165, -86, side * 188, -28 + wave);
    ctx.stroke();

    // Main volumetric tube wall
    const tubeGrad = ctx.createLinearGradient(side * 55, -85, side * 190, -25);
    tubeGrad.addColorStop(0, "#D97F8F");
    tubeGrad.addColorStop(0.5, "#E8A3AD");
    tubeGrad.addColorStop(1, "#C56B7C");
    ctx.strokeStyle = tubeGrad;
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(side * 56, -54);
    ctx.bezierCurveTo(side * 105, -96, side * 165, -86, side * 188, -28 + wave);
    ctx.stroke();

    // Glossy tubular specular sheen
    ctx.strokeStyle = "rgba(255, 244, 242, 0.55)";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(side * 60, -58);
    ctx.bezierCurveTo(side * 108, -100, side * 160, -90, side * 183, -34 + wave);
    ctx.stroke();

    // Gently waving fimbriae petals cupping the ovary
    for (let i = 0; i < 5; i++) {
      const ang = (i - 2) * 0.28 + Math.sin(time * 2.6 + i * 0.7) * 0.08;
      const fx = side * 186 + Math.cos(ang + (side === 1 ? Math.PI * 0.48 : Math.PI * 0.52)) * 22;
      const fy = -22 + wave + Math.sin(ang + Math.PI * 0.5) * 20;
      ctx.fillStyle = i % 2 === 0 ? "#D87C8D" : "#E59AA5";
      ctx.beginPath();
      ctx.moveTo(side * 184, -26 + wave);
      ctx.quadraticCurveTo(side * 180 + side * (i * 3), -12 + wave, fx, fy);
      ctx.quadraticCurveTo(fx - side * 5, fy - 5, side * 188, -24 + wave);
      ctx.fill();
    }

    // Ovarian ligament connecting ovary to uterus wall
    ctx.strokeStyle = "#E3C2C2";
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(side * 58, -24);
    ctx.quadraticCurveTo(side * 104, -14, side * 138, 12);
    ctx.stroke();

    ctx.restore();
  }

  // Outer volumetric uterus body (myometrium)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-78, -56);
  ctx.bezierCurveTo(-72, -106, -24, -118, 0, -112);
  ctx.bezierCurveTo(24, -118, 72, -106, 78, -56);
  ctx.bezierCurveTo(72, -10, 44, 24, 30, 62);
  ctx.bezierCurveTo(26, 86, 28, 108, 22, 128);
  ctx.lineTo(-22, 128);
  ctx.bezierCurveTo(-28, 108, -26, 86, -30, 62);
  ctx.bezierCurveTo(-44, 24, -72, -10, -78, -56);
  ctx.closePath();

  const myoGrad = ctx.createRadialGradient(-20, -40, 12, 0, 10, 145);
  myoGrad.addColorStop(0, "#F3BEC1");
  myoGrad.addColorStop(0.45, "#DE8996");
  myoGrad.addColorStop(0.82, "#B95E71");
  myoGrad.addColorStop(1, "#8A3E53");
  ctx.fillStyle = myoGrad;
  ctx.fill();
  ctx.strokeStyle = "rgba(74, 29, 61, 0.35)";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Inner cutaway uterine cavity wall + dynamic endometrial lining thickness
  const inset = lerp(3, 18, clamp(liningThickness, 0, 1));
  ctx.beginPath();
  ctx.moveTo(-48, -46);
  ctx.quadraticCurveTo(0, -64, 48, -46);
  ctx.bezierCurveTo(36, -12, 16, 24, 9, 64);
  ctx.lineTo(9, 128);
  ctx.lineTo(-9, 128);
  ctx.lineTo(-9, 64);
  ctx.bezierCurveTo(-16, 24, -36, -12, -48, -46);
  ctx.closePath();
  const liningGrad = ctx.createLinearGradient(0, -62, 0, 120);
  liningGrad.addColorStop(0, shedAmount > 0.1 ? "#C45D6D" : "#E68D98");
  liningGrad.addColorStop(0.6, "#C96A7A");
  liningGrad.addColorStop(1, "#9B4156");
  ctx.fillStyle = liningGrad;
  ctx.fill();

  // Inner dark cavity opening (shrinks as lining thickens, widens when thin!)
  const cavFactor = clamp(1 - liningThickness * 0.72, 0.25, 0.92);
  ctx.beginPath();
  ctx.moveTo(-34 * cavFactor - inset * 0.12, -42 + inset * 0.1);
  ctx.quadraticCurveTo(0, -54 + inset * 0.35, 34 * cavFactor + inset * 0.12, -42 + inset * 0.1);
  ctx.bezierCurveTo(22 * cavFactor, -10, 7 * cavFactor, 24, 4.5, 68);
  ctx.lineTo(4.5, 128);
  ctx.lineTo(-4.5, 128);
  ctx.lineTo(-4.5, 68);
  ctx.bezierCurveTo(-7 * cavFactor, 24, -22 * cavFactor, -10, -34 * cavFactor - inset * 0.12, -42 + inset * 0.1);
  ctx.closePath();
  ctx.fillStyle = "#5F223A";
  ctx.fill();

  // Animated endometrial shedding droplets traveling down through cervical canal!
  if (shedAmount > 0.04) {
    for (let i = 0; i < 16; i++) {
      const flow = ((time * 0.55 + i * 0.068) % 1);
      const px = Math.sin(i * 3.1 + flow * 5) * lerp(22, 3.2, smooth(0, 0.45, flow));
      const py = lerp(-40, 134, flow);
      const r = lerp(3.8, 2.2, flow) * shedAmount;
      ctx.fillStyle = `rgba(176, 52, 74, ${(0.88 - flow * 0.4) * shedAmount})`;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Glossy fundus highlight arc
  ctx.strokeStyle = "rgba(255, 246, 244, 0.58)";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-48, -80);
  ctx.bezierCurveTo(-24, -104, 24, -104, 48, -80);
  ctx.stroke();
  ctx.restore();

  // Symbolic hormone messenger particles (clearly marked in legend)
  if (showParticles !== "none") {
    const color =
      showParticles === "brain-to-ovary"
        ? "#8F3F5E"
        : showParticles === "progesterone"
          ? "#C48B4E"
          : "#C85B7B";

    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      if (showParticles === "brain-to-ovary") {
        ctx.moveTo(0, -148);
        ctx.quadraticCurveTo(side * 105, -135, side * 165, 16);
      } else {
        ctx.moveTo(side * 158, 16);
        ctx.quadraticCurveTo(side * 96, 58, side * 24, -14);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      for (let k = 0; k < 3; k++) {
        const u = (time * 0.45 + k / 3) % 1;
        let px: number;
        let py: number;
        if (showParticles === "brain-to-ovary") {
          const x0 = 0, y0 = -148, x1 = side * 105, y1 = -135, x2 = side * 165, y2 = 16;
          px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * x1 + u * u * x2;
          py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * y1 + u * u * y2;
        } else {
          const x0 = side * 158, y0 = 16, x1 = side * 96, y1 = 58, x2 = side * 24, y2 = -14;
          px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * x1 + u * u * x2;
          py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * y1 + u * u * y2;
        }
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = "#FFFDFC";
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  ctx.restore();
}

/**
 * Draws a rich volumetric ovary (normal resting or cutaway zoomed-in!)
 */
function drawOvary(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  opts: {
    cutaway?: boolean;
    follicleGrowth?: number; // 0..1
    ovulationRelease?: number; // 0..1
    corpusLuteum?: number; // 0..1
    regression?: number; // 0..1
    time: number;
  }
) {
  const {
    cutaway = false,
    follicleGrowth = 0,
    ovulationRelease = 0,
    corpusLuteum = 0,
    regression = 0,
    time,
  } = opts;

  ctx.save();
  // Ground shadow
  const sh = ctx.createRadialGradient(cx, cy + ry * 0.95, rx * 0.1, cx, cy + ry * 0.95, rx * 1.1);
  sh.addColorStop(0, "rgba(61, 24, 51, 0.16)");
  sh.addColorStop(1, "rgba(61, 24, 51, 0)");
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(cx, cy + ry * 0.95, rx * 0.98, ry * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Outer ovary pearl-blush body
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, -0.05, 0, Math.PI * 2);
  const og = ctx.createRadialGradient(cx - rx * 0.28, cy - ry * 0.35, rx * 0.1, cx, cy, rx * 1.15);
  og.addColorStop(0, "#FFF9F7");
  og.addColorStop(0.38, "#F2DDD8");
  og.addColorStop(0.76, "#D6AAA8");
  og.addColorStop(1, "#A87074");
  ctx.fillStyle = og;
  ctx.fill();
  ctx.strokeStyle = "rgba(74, 29, 61, 0.3)";
  ctx.lineWidth = Math.max(1.2, rx * 0.018);
  ctx.stroke();

  if (cutaway) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.9, ry * 0.86, -0.05, 0, Math.PI * 2);
    ctx.clip();

    const sg = ctx.createRadialGradient(cx - rx * 0.18, cy - ry * 0.2, rx * 0.08, cx, cy, rx);
    sg.addColorStop(0, "#F9E5E3");
    sg.addColorStop(0.55, "#E0ACB0");
    sg.addColorStop(1, "#9B5F69");
    ctx.fillStyle = sg;
    ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);

    // Primordial resting follicles
    const dots = [
      { a: -2.4, r: 0.62, s: 0.08 },
      { a: -1.7, r: 0.65, s: 0.09 },
      { a: 2.35, r: 0.63, s: 0.085 },
      { a: 1.5, r: 0.64, s: 0.09 },
    ];
    for (const d of dots) {
      const fx = cx + Math.cos(d.a) * rx * d.r;
      const fy = cy + Math.sin(d.a) * ry * d.r;
      const fr = rx * d.s;
      ctx.fillStyle = "#FFFDFC";
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(143, 63, 94, 0.45)";
      ctx.beginPath();
      ctx.arc(fx, fy, fr * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    // Growing dominant antral follicle
    if (follicleGrowth > 0.02 && ovulationRelease < 0.95) {
      const fx = lerp(cx - rx * 0.1, cx + rx * 0.5, follicleGrowth);
      const fy = cy - ry * 0.08;
      const fr = rx * lerp(0.16, 0.47, follicleGrowth);
      ctx.save();
      ctx.globalAlpha = 1 - ovulationRelease * 0.55;
      const fg = ctx.createRadialGradient(fx - fr * 0.25, fy - fr * 0.25, fr * 0.1, fx, fy, fr);
      fg.addColorStop(0, "#FFFFFF");
      fg.addColorStop(0.55, "#FBE8EB");
      fg.addColorStop(1, "#C57C8A");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(74, 29, 61, 0.35)";
      ctx.lineWidth = Math.max(1.2, rx * 0.014);
      ctx.stroke();

      // Oocyte inside prior to release
      if (ovulationRelease < 0.18) {
        const er = Math.max(rx * 0.08, fr * 0.27);
        const eg = ctx.createRadialGradient(fx - er * 0.3, fy - er * 0.3, er * 0.1, fx, fy, er);
        eg.addColorStop(0, "#FFFFFF");
        eg.addColorStop(0.6, "#F7DCCF");
        eg.addColorStop(1, "#B86B78");
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(fx + fr * 0.12, fy, er, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(74, 29, 61, 0.45)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Golden-amber scalloped Corpus Luteum
    if (corpusLuteum > 0.02) {
      const clX = cx + rx * 0.32;
      const clY = cy;
      const clR = rx * lerp(0.16, 0.41, corpusLuteum) * lerp(1, 0.56, regression);
      ctx.save();
      ctx.globalAlpha = clamp(corpusLuteum, 0, 1);
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const wv = 1 + 0.15 * Math.sin(a * 11 + time * 0.8);
        const px = clX + Math.cos(a) * clR * wv;
        const py = clY + Math.sin(a) * clR * wv;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      const cg = ctx.createRadialGradient(clX - clR * 0.2, clY - clR * 0.2, clR * 0.1, clX, clY, clR * 1.1);
      if (regression < 0.65) {
        cg.addColorStop(0, "#FCE7C5");
        cg.addColorStop(0.5, "#E0AE70");
        cg.addColorStop(1, "#A86E42");
      } else {
        cg.addColorStop(0, "#F7F1ED");
        cg.addColorStop(1, "#BBA8A0");
      }
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.strokeStyle = "rgba(74, 29, 61, 0.28)";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Central core
      ctx.fillStyle = "rgba(182, 102, 86, 0.5)";
      ctx.beginPath();
      ctx.arc(clX, clY, clR * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // Ovulation released egg bursting out & gliding right into the fallopian tube!
  if (ovulationRelease > 0.05) {
    const t = smooth(0.08, 1, ovulationRelease);
    const puffFade = 1 - smooth(0.18, 0.72, ovulationRelease);
    if (puffFade > 0.02) {
      const pf = ctx.createRadialGradient(cx + rx * 0.94, cy - ry * 0.1, 4, cx + rx * 0.98, cy - ry * 0.1, rx * 0.52);
      pf.addColorStop(0, `rgba(255, 253, 252, ${0.85 * puffFade})`);
      pf.addColorStop(0.5, `rgba(244, 200, 212, ${0.5 * puffFade})`);
      pf.addColorStop(1, "rgba(244, 200, 212, 0)");
      ctx.fillStyle = pf;
      ctx.beginPath();
      ctx.arc(cx + rx * 0.98, cy - ry * 0.1, rx * 0.52, 0, Math.PI * 2);
      ctx.fill();
    }

    const ex = lerp(cx + rx * 0.72, cx + rx * 1.9, t);
    const ey = cy - ry * 0.12 - Math.sin(t * Math.PI) * ry * 0.36;
    const er = rx * 0.13;
    const halo = ctx.createRadialGradient(ex, ey, er * 0.5, ex, ey, er * 2.2);
    halo.addColorStop(0, "rgba(255, 253, 252, 0.95)");
    halo.addColorStop(0.6, "rgba(232, 160, 178, 0.48)");
    halo.addColorStop(1, "rgba(232, 160, 178, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(ex, ey, er * 2.2, 0, Math.PI * 2);
    ctx.fill();

    const eg = ctx.createRadialGradient(ex - er * 0.3, ey - er * 0.3, er * 0.1, ex, ey, er);
    eg.addColorStop(0, "#FFFFFF");
    eg.addColorStop(0.55, "#F9DCCF");
    eg.addColorStop(1, "#B85C72");
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(ex, ey, er, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(74, 29, 61, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // Glossy rim specular highlight
  ctx.strokeStyle = "rgba(255, 253, 252, 0.55)";
  ctx.lineWidth = Math.max(1.5, rx * 0.024);
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * 0.95, ry * 0.92, -0.05, -2.55, -1.05);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a crisp live animated callout tag pointing directly to an anatomical structure.
 */
function drawCallout(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  lx: number,
  ly: number,
  label: string,
  alpha: number
) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.strokeStyle = "#4A1D3D";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(lx, ly);
  ctx.stroke();

  ctx.fillStyle = "#FFFDFC";
  ctx.beginPath();
  ctx.arc(ax, ay, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#8F3F5E";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = "600 12px system-ui, -apple-system, sans-serif";
  const tw = ctx.measureText(label).width;
  const alignRight = lx < ax;
  const bx = alignRight ? lx - tw - 18 : lx + 4;
  ctx.fillStyle = "rgba(255, 253, 252, 0.94)";
  ctx.strokeStyle = "#E7D1D6";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(bx, ly - 13, tw + 16, 26, 13);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#3D1833";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(label, bx + 8, ly);
  ctx.restore();
}

/**
 * Draws a sleek horizontal endometrium thickness meter right on the stage.
 */
function drawLiningMeter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  thickness: number, // 0..1
  title: string,
  status: string,
  shedding: boolean
) {
  ctx.save();
  ctx.fillStyle = "rgba(255, 253, 252, 0.92)";
  ctx.strokeStyle = "#E8D5DA";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#3D1833";
  ctx.font = "600 11px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText(title, x + 14, y + 12);

  ctx.fillStyle = "#8F3F5E";
  ctx.font = "600 11px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(status, x + w - 14, y + 12);

  const barX = x + 14;
  const barY = y + 36;
  const barW = w - 28;
  const barH = h - 52;
  ctx.fillStyle = "#F5E5E8";
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 10);
  ctx.fill();

  const fillH = Math.max(8, barH * clamp(thickness, 0.12, 1));
  const fg = ctx.createLinearGradient(0, barY + barH - fillH, 0, barY + barH);
  fg.addColorStop(0, shedding ? "#C45068" : "#DF8596");
  fg.addColorStop(1, "#8A364E");
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.roundRect(barX, barY + barH - fillH, barW, fillH, 10);
  ctx.fill();
  ctx.restore();
}

/**
 * Evaluates normalized (0..1) illustrative hormone levels across a generic cycle (u in 0..1).
 * Not personal measurements or fixed day numbers.
 */
function hormoneLevels(u: number) {
  const estrogen =
    0.16 +
    0.72 * Math.exp(-Math.pow((u - 0.45) / 0.12, 2)) +
    0.42 * Math.exp(-Math.pow((u - 0.74) / 0.15, 2));
  const progesterone =
    0.08 + 0.86 * Math.exp(-Math.pow((u - 0.75) / 0.14, 2));
  const fsh =
    0.34 * Math.exp(-Math.pow((u - 0.18) / 0.14, 2)) +
    0.58 * Math.exp(-Math.pow((u - 0.51) / 0.045, 2)) +
    0.16;
  const lh =
    0.12 + 0.86 * Math.exp(-Math.pow((u - 0.51) / 0.036, 2));
  return {
    estrogen: clamp(estrogen, 0.06, 0.96),
    progesterone: clamp(progesterone, 0.06, 0.96),
    fsh: clamp(fsh, 0.06, 0.96),
    lh: clamp(lh, 0.06, 0.96),
  };
}

/**
 * Draws a sleek, compact illustrative hormone curve ribbon along the bottom of the stage.
 */
function drawHormoneStrip(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sceneId: AnimationSceneId,
  p: number,
  labels: CanvasLabels
) {
  const padX = Math.max(18, w * 0.04);
  const stripH = clamp(h * 0.145, 58, 82);
  const x = padX;
  const y = h - stripH - Math.max(12, h * 0.025);
  const sw = w - padX * 2;

  ctx.save();
  ctx.fillStyle = "rgba(255, 253, 252, 0.88)";
  ctx.strokeStyle = "#E8D5DA";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.roundRect(x, y, sw, stripH, 16);
  ctx.fill();
  ctx.stroke();

  // Compute active cycle marker position u (0..1)
  let markerU = p;
  if (sceneId === "menstrual") markerU = lerp(0.02, 0.19, p);
  else if (sceneId === "follicular") markerU = lerp(0.19, 0.46, p);
  else if (sceneId === "ovulation") markerU = lerp(0.46, 0.57, p);
  else if (sceneId === "luteal") markerU = lerp(0.57, 0.98, p);

  // Header & legend row
  const headerY = y + 14;
  ctx.fillStyle = "#4A1D3D";
  ctx.font = "600 10.5px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(labels.hormoneCurveTitle, x + 14, headerY);

  const series = [
    { key: "estrogen" as const, label: labels.estrogen, color: "#C85B7B" },
    { key: "progesterone" as const, label: labels.progesterone, color: "#C48B4E" },
    { key: "fsh" as const, label: labels.fsh, color: "#8F3F5E" },
    { key: "lh" as const, label: labels.lh, color: "#4A1D3D" },
  ];

  // Compact inline legend right-aligned (skip labels on ultra-narrow mobile canvases)
  if (w >= 460) {
    let lx = x + sw - 14;
    ctx.font = "600 10px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "right";
    for (let i = series.length - 1; i >= 0; i--) {
      const s = series[i];
      ctx.fillStyle = "#5E4752";
      ctx.fillText(s.label, lx, headerY);
      const tw = ctx.measureText(s.label).width;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(lx - tw - 7, headerY, 3.3, 0, Math.PI * 2);
      ctx.fill();
      lx -= tw + 22;
    }
  }

  // Plot area
  const px = x + 14;
  const py = y + 26;
  const pw = sw - 28;
  const ph = stripH - 36;

  // Baseline guide
  ctx.strokeStyle = "rgba(180, 140, 152, 0.28)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(px, py + ph);
  ctx.lineTo(px + pw, py + ph);
  ctx.stroke();

  // Subtle ghost reference curves (full cycle shape)
  const steps = 64;
  for (const s of series) {
    ctx.strokeStyle = s.color;
    ctx.globalAlpha = 0.2;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const val = hormoneLevels(u)[s.key];
      const cxp = px + u * pw;
      const cyp = py + ph - val * ph;
      if (i === 0) ctx.moveTo(cxp, cyp);
      else ctx.lineTo(cxp, cyp);
    }
    ctx.stroke();
  }

  // Active traced curves up to markerU
  ctx.globalAlpha = 0.95;
  const activeSteps = Math.max(2, Math.round(markerU * steps));
  for (const s of series) {
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    for (let i = 0; i <= activeSteps; i++) {
      const u = Math.min(markerU, i / steps);
      const val = hormoneLevels(u)[s.key];
      const cxp = px + u * pw;
      const cyp = py + ph - val * ph;
      if (i === 0) ctx.moveTo(cxp, cyp);
      else ctx.lineTo(cxp, cyp);
    }
    ctx.stroke();
  }

  // Moving vertical timeline marker + glowing dots
  const mx = px + markerU * pw;
  ctx.strokeStyle = "rgba(74, 29, 61, 0.35)";
  ctx.lineWidth = 1.2;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(mx, py - 2);
  ctx.lineTo(mx, py + ph);
  ctx.stroke();
  ctx.setLineDash([]);

  const cur = hormoneLevels(markerU);
  for (const s of series) {
    const my = py + ph - cur[s.key] * ph;
    ctx.fillStyle = "#FFFDFC";
    ctx.beginPath();
    ctx.arc(mx, my, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 1.9;
    ctx.stroke();
  }

  ctx.restore();
}

export function CycleAnimationCanvas({
  sceneId,
  progress,
  ambientTime,
  language,
  ariaLabel,
}: CycleAnimationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [resizeTick, setResizeTick] = useState(0);

  useEffect(() => {
    const onResize = () => setResizeTick((t) => t + 1);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 960;
    const h = canvas.clientHeight || 540;
    const tw = Math.round(w * dpr);
    const th = Math.round(h * dpr);
    if (canvas.width !== tw || canvas.height !== th) {
      canvas.width = tw;
      canvas.height = th;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    drawBackdrop(ctx, w, h);

    const labels = CANVAS_LABELS[language];
    const p = clamp(progress, 0, 1);
    const stageH = h * 0.82; // Keep upper 82% dedicated to moving anatomy; bottom strip for hormone curves
    const baseScale = Math.min(w / 620, stageH / 315);

    if (sceneId === "intro") {
      const reveal = smooth(0, 0.28, p);
      const showSignals = p >= 0.65 ? "brain-to-ovary" : "none";
      const cy = stageH * 0.54;
      drawFullUterus(ctx, w * 0.5, cy, baseScale * 0.92, 0.55, 0, ambientTime, reveal, showSignals);
      drawOvary(ctx, w * 0.5 - 154 * baseScale * 0.92, cy + 16 * baseScale * 0.92, 30 * baseScale * 0.92, 21 * baseScale * 0.92, { time: ambientTime });
      drawOvary(ctx, w * 0.5 + 154 * baseScale * 0.92, cy + 16 * baseScale * 0.92, 30 * baseScale * 0.92, 21 * baseScale * 0.92, { time: ambientTime });

      drawCallout(ctx, w * 0.5 - 22 * baseScale, cy - 74 * baseScale, w * 0.28, stageH * 0.16, labels.uterus, smooth(0.15, 0.35, p));
      drawCallout(ctx, w * 0.5 + 112 * baseScale, cy - 68 * baseScale, w * 0.72, stageH * 0.16, labels.fallopianTube, smooth(0.22, 0.42, p));
      drawCallout(ctx, w * 0.5 + 156 * baseScale, cy + 16 * baseScale, w * 0.75, stageH * 0.58, labels.ovary, smooth(0.3, 0.5, p));
      drawCallout(ctx, w * 0.5 - 18 * baseScale, cy - 12 * baseScale, w * 0.24, stageH * 0.56, labels.uterineLining, smooth(0.42, 0.62, p));
      drawCallout(ctx, w * 0.5 + 16 * baseScale, cy + 88 * baseScale, w * 0.69, stageH * 0.86, labels.cervix, smooth(0.48, 0.68, p));
    } else if (sceneId === "menstrual") {
      const thickness = lerp(0.92, 0.18, smooth(0.12, 0.88, p));
      const shed = smooth(0.1, 0.25, p) * (1 - smooth(0.82, 1, p));
      const cy = stageH * 0.52;
      drawFullUterus(ctx, w * 0.39, cy, baseScale * 0.98, thickness, shed, ambientTime, 1, "none");
      drawOvary(ctx, w * 0.39 - 166 * baseScale * 0.98, cy + 16 * baseScale * 0.98, 30 * baseScale * 0.98, 21 * baseScale * 0.98, { time: ambientTime });
      drawOvary(ctx, w * 0.39 + 166 * baseScale * 0.98, cy + 16 * baseScale * 0.98, 30 * baseScale * 0.98, 21 * baseScale * 0.98, { time: ambientTime });
      drawLiningMeter(ctx, w * 0.72, stageH * 0.18, w * 0.23, stageH * 0.62, thickness, labels.liningTitle, shed > 0.2 ? labels.shedding : labels.resting, true);
    } else if (sceneId === "follicular") {
      const follicle = smooth(0.08, 0.92, p);
      const thickness = lerp(0.2, 0.76, smooth(0.28, 0.95, p));
      const oy = stageH * 0.52;
      drawOvary(ctx, w * 0.33, oy, Math.min(w * 0.17, stageH * 0.3), Math.min(w * 0.12, stageH * 0.21), {
        cutaway: true,
        follicleGrowth: follicle,
        time: ambientTime,
      });
      drawCallout(ctx, w * 0.33 + 32 * baseScale, oy - 22 * baseScale, w * 0.24, stageH * 0.15, labels.maturingFollicle, smooth(0.18, 0.45, p));
      drawFullUterus(ctx, w * 0.74, stageH * 0.59, baseScale * 0.6, thickness, 0, ambientTime, 1, "ovary-to-uterus");
      drawLiningMeter(ctx, w * 0.58, stageH * 0.08, w * 0.36, stageH * 0.21, thickness, labels.estrogenLining, labels.rebuilding, false);
    } else if (sceneId === "ovulation") {
      const ovRel = smooth(0.22, 0.96, p);
      ctx.save();
      const ox = w * 0.34;
      const oy = stageH * 0.56;
      const rx = Math.min(w * 0.16, stageH * 0.29);
      const ry = rx * 0.72;
      const wave = Math.sin(ambientTime * 2.8) * 6;
      const tg = ctx.createLinearGradient(ox + rx * 1.1, oy - ry, ox + rx * 2.7, oy);
      tg.addColorStop(0, "#EBA6B1");
      tg.addColorStop(1, "#C56B7C");
      ctx.strokeStyle = tg;
      ctx.lineWidth = Math.max(22, rx * 0.34);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ox + rx * 1.25, oy - ry * 0.18 + wave);
      ctx.bezierCurveTo(ox + rx * 1.8, oy - ry * 0.85, ox + rx * 2.35, oy - ry * 0.25, ox + rx * 2.75, oy + ry * 0.28);
      ctx.stroke();
      ctx.restore();

      drawOvary(ctx, ox, oy, rx, ry, {
        cutaway: true,
        follicleGrowth: 1,
        ovulationRelease: ovRel,
        time: ambientTime,
      });

      const lhGlow = Math.exp(-Math.pow((p - 0.24) / 0.16, 2));
      const badgeLabel = p < 0.32 ? labels.lhSurge : p < 0.68 ? labels.eggReleased : labels.enteringTube;
      ctx.save();
      ctx.font = "600 12px system-ui, -apple-system, sans-serif";
      const bw = Math.max(176, ctx.measureText(badgeLabel).width + 36);
      ctx.fillStyle = `rgba(74, 29, 61, ${0.85 + lhGlow * 0.15})`;
      ctx.beginPath();
      ctx.roundRect(w * 0.5 - bw / 2, stageH * 0.08, bw, 34, 17);
      ctx.fill();
      ctx.fillStyle = "#FFFDFC";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badgeLabel, w * 0.5, stageH * 0.08 + 17);
      ctx.restore();
    } else {
      const cl = smooth(0.06, 0.42, p);
      const reg = smooth(0.76, 1, p);
      const thickness = lerp(0.74, 1, smooth(0.1, 0.56, p)) * lerp(1, 0.82, smooth(0.78, 1, p));
      const oy = stageH * 0.52;
      drawOvary(ctx, w * 0.33, oy, Math.min(w * 0.17, stageH * 0.3), Math.min(w * 0.12, stageH * 0.21), {
        cutaway: true,
        corpusLuteum: cl,
        regression: reg,
        time: ambientTime,
      });
      drawCallout(ctx, w * 0.33 + 30 * baseScale, oy - 10 * baseScale, w * 0.24, stageH * 0.15, labels.corpusLuteum, smooth(0.16, 0.42, p));
      drawFullUterus(ctx, w * 0.74, stageH * 0.59, baseScale * 0.6, thickness, 0, ambientTime, 1, "progesterone");
      drawLiningMeter(ctx, w * 0.58, stageH * 0.08, w * 0.36, stageH * 0.21, thickness, labels.progesteroneLining, reg > 0.3 ? labels.easingDown : labels.supported, false);
    }

    drawHormoneStrip(ctx, w, h, sceneId, p, labels);
    ctx.restore();
  }, [sceneId, progress, ambientTime, language, resizeTick]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={ariaLabel}
      className="block aspect-[16/9] w-full rounded-[1.5rem] border border-[#E8D5DA] bg-[#FAF4F2]"
    />
  );
}
