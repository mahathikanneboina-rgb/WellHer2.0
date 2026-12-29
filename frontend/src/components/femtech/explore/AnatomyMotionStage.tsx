"use client";

import { useEffect, useRef } from "react";
import type { ExplorePhaseTopicId } from "@/types/femtech";

export interface AnatomyMotionStageProps {
  /** Normalized illustrative cycle progress from 0 to 1. */
  progress: number;
  /** Choose ovary follicle view, endometrial lining view, or side-by-side paired view. */
  mode?: "ovary" | "lining" | "paired";
  /** Accessible label describing the scientific visualization. */
  ariaLabel: string;
  /** Optional compact styling for phase cards. */
  compact?: boolean;
  /** Show subtle in-canvas anatomical micro-labels. */
  showLabels?: boolean;
  /** Optional highlight focus for hormone-linked anatomy. */
  focusTarget?: "none" | "ovary" | "lining" | "follicle" | "corpus-luteum";
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Computes illustrative relative endometrial functionalis thickness (0.14..1.0)
 * across a single cycle normalized from 0 to 1.
 * NOTE: Relative educational visualization only — not a universal measurement.
 */
export function getIllustrativeLiningThickness(progress: number): number {
  const p = ((progress % 1) + 1) % 1;
  if (p < 0.18) {
    // Menstrual shedding
    return lerp(0.82, 0.16, smoothstep(0.0, 0.17, p));
  }
  if (p < 0.48) {
    // Proliferative rebuilding (estrogen-driven)
    return lerp(0.16, 0.72, smoothstep(0.18, 0.48, p));
  }
  if (p < 0.86) {
    // Secretory maturation (progesterone-supported)
    return lerp(0.72, 1.0, smoothstep(0.48, 0.78, p));
  }
  // Gentle late-luteal decline before next cycle
  return lerp(1.0, 0.82, smoothstep(0.86, 1.0, p));
}

export function getPhaseFromProgress(progress: number): ExplorePhaseTopicId {
  const p = ((progress % 1) + 1) % 1;
  if (p < 0.18) return "phase:menstrual";
  if (p < 0.46) return "phase:follicular";
  if (p < 0.56) return "phase:ovulation";
  return "phase:luteal";
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawSoftStudioBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#FAF7F3");
  bg.addColorStop(0.5, "#F4EEE7");
  bg.addColorStop(1, "#E8DACD");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft studio spotlight
  const spot = ctx.createRadialGradient(
    w * 0.45,
    h * 0.3,
    w * 0.04,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.65
  );
  spot.addColorStop(0, "rgba(255, 252, 249, 0.78)");
  spot.addColorStop(0.65, "rgba(255, 252, 249, 0.08)");
  spot.addColorStop(1, "rgba(73, 54, 47, 0.09)");
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, w, h);
}

function drawOvaryCrossSection(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  progress: number,
  showLabels: boolean,
  highlight: boolean
) {
  const p = ((progress % 1) + 1) % 1;

  // Ambient soft ground shadow beneath ovary
  ctx.save();
  const shadowGrad = ctx.createRadialGradient(
    cx + rx * 0.04,
    cy + ry * 0.92,
    rx * 0.1,
    cx + rx * 0.04,
    cy + ry * 0.92,
    rx * 1.1
  );
  shadowGrad.addColorStop(0, "rgba(73, 54, 47, 0.20)");
  shadowGrad.addColorStop(0.6, "rgba(73, 54, 47, 0.06)");
  shadowGrad.addColorStop(1, "rgba(73, 54, 47, 0)");
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(cx + rx * 0.04, cy + ry * 0.92, rx * 0.96, ry * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Subtle curved fallopian tube fimbriae cradling right side (ovulation target)
  const tubeEntryX = cx + rx * 0.96;
  const tubeEntryY = cy - ry * 0.14;
  ctx.save();
  const tubeGrad = ctx.createLinearGradient(
    tubeEntryX - rx * 0.12,
    tubeEntryY - ry * 0.65,
    tubeEntryX + rx * 0.52,
    tubeEntryY + ry * 0.22
  );
  tubeGrad.addColorStop(0, "#EBD2BF");
  tubeGrad.addColorStop(0.55, "#C89B96");
  tubeGrad.addColorStop(1, "#AD7561");
  ctx.fillStyle = tubeGrad;
  ctx.strokeStyle = "rgba(73, 54, 47, 0.35)";
  ctx.lineWidth = Math.max(1, rx * 0.015);
  ctx.beginPath();
  ctx.moveTo(tubeEntryX + rx * 0.06, tubeEntryY - ry * 0.52);
  ctx.bezierCurveTo(
    tubeEntryX + rx * 0.48,
    tubeEntryY - ry * 0.64,
    tubeEntryX + rx * 0.56,
    tubeEntryY - ry * 0.05,
    tubeEntryX + rx * 0.45,
    tubeEntryY + ry * 0.38
  );
  ctx.bezierCurveTo(
    tubeEntryX + rx * 0.24,
    tubeEntryY + ry * 0.16,
    tubeEntryX + rx * 0.02,
    tubeEntryY + ry * 0.22,
    tubeEntryX - rx * 0.06,
    tubeEntryY + ry * 0.05
  );
  ctx.bezierCurveTo(
    tubeEntryX + rx * 0.08,
    tubeEntryY - ry * 0.18,
    tubeEntryX - rx * 0.04,
    tubeEntryY - ry * 0.36,
    tubeEntryX + rx * 0.06,
    tubeEntryY - ry * 0.52
  );
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gentle fimbriae folds
  ctx.strokeStyle = "rgba(255, 252, 249, 0.55)";
  ctx.lineWidth = Math.max(0.8, rx * 0.013);
  for (let i = 0; i < 4; i++) {
    const offsetY = (i - 1.5) * ry * 0.13;
    ctx.beginPath();
    ctx.moveTo(tubeEntryX + rx * 0.01, tubeEntryY - ry * 0.06 + offsetY);
    ctx.quadraticCurveTo(
      tubeEntryX + rx * 0.22,
      tubeEntryY - ry * 0.14 + offsetY * 0.9,
      tubeEntryX + rx * 0.36,
      tubeEntryY + offsetY * 0.7
    );
    ctx.stroke();
  }
  ctx.restore();

  // Main volumetric ovary body
  ctx.save();
  if (highlight) {
    ctx.shadowColor = "rgba(92, 67, 82, 0.32)";
    ctx.shadowBlur = rx * 0.24;
  }

  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, -0.06, 0, Math.PI * 2);

  const outerGrad = ctx.createRadialGradient(
    cx - rx * 0.28,
    cy - ry * 0.34,
    rx * 0.08,
    cx,
    cy,
    rx * 1.15
  );
  outerGrad.addColorStop(0, "#FFF9F4");
  outerGrad.addColorStop(0.32, "#EFE0D3");
  outerGrad.addColorStop(0.7, "#D6B7A9");
  outerGrad.addColorStop(1, "#A87B6C");
  ctx.fillStyle = outerGrad;
  ctx.fill();
  ctx.restore();

  // Cutaway inner stroma cross-section
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * 0.91, ry * 0.87, -0.06, 0, Math.PI * 2);
  ctx.clip();

  const stromaGrad = ctx.createRadialGradient(
    cx - rx * 0.18,
    cy - ry * 0.22,
    rx * 0.06,
    cx + rx * 0.1,
    cy + ry * 0.1,
    rx * 1.05
  );
  stromaGrad.addColorStop(0, "#F5E2D7");
  stromaGrad.addColorStop(0.45, "#DFB8AA");
  stromaGrad.addColorStop(0.82, "#B98679");
  stromaGrad.addColorStop(1, "#8D5E57");
  ctx.fillStyle = stromaGrad;
  ctx.fillRect(cx - rx * 1.2, cy - ry * 1.2, rx * 2.4, ry * 2.4);

  // Subtle vascular hilum filaments
  ctx.strokeStyle = "rgba(92, 67, 82, 0.22)";
  ctx.lineWidth = Math.max(0.9, rx * 0.015);
  for (let i = 0; i < 6; i++) {
    const spread = (i - 2.5) * 0.26;
    ctx.beginPath();
    ctx.moveTo(cx - rx * 0.95, cy + ry * 0.12);
    ctx.bezierCurveTo(
      cx - rx * 0.38,
      cy + ry * (0.05 + spread * 0.6),
      cx + rx * 0.08,
      cy + ry * (spread * 0.9),
      cx + rx * 0.48,
      cy + ry * (spread * 1.1)
    );
    ctx.stroke();
  }

  // Deterministic resting primordial follicles around cortex
  const resting = [
    { a: -2.4, r: 0.62, s: 0.07 },
    { a: -1.75, r: 0.66, s: 0.085 },
    { a: 2.3, r: 0.64, s: 0.075 },
    { a: 1.55, r: 0.65, s: 0.095 },
    { a: 0.95, r: 0.64, s: 0.08 },
    { a: -2.85, r: 0.56, s: 0.06 },
  ];
  for (const f of resting) {
    const fx = cx + Math.cos(f.a) * rx * f.r;
    const fy = cy + Math.sin(f.a) * ry * f.r;
    const fr = rx * f.s;
    const fg = ctx.createRadialGradient(
      fx - fr * 0.3,
      fy - fr * 0.3,
      fr * 0.1,
      fx,
      fy,
      fr
    );
    fg.addColorStop(0, "#FFFCF9");
    fg.addColorStop(0.55, "#EBD2BF");
    fg.addColorStop(1, "#9E6E64");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(fx, fy, fr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(73, 54, 47, 0.25)";
    ctx.lineWidth = Math.max(0.7, rx * 0.008);
    ctx.stroke();

    ctx.fillStyle = "rgba(92, 67, 82, 0.45)";
    ctx.beginPath();
    ctx.arc(fx, fy, fr * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }

  // Secondary/Dominant follicle growth (0 -> 0.52), rupture (0.46 -> 0.58)
  const follicleOpacity =
    p < 0.58 ? 1 : 1 - smoothstep(0.58, 0.72, p);

  if (follicleOpacity > 0.02) {
    const growth =
      p < 0.18
        ? lerp(0.14, 0.22, p / 0.18)
        : p < 0.48
          ? lerp(0.22, 0.47, smoothstep(0.18, 0.48, p))
          : 0.47;
    const moveOut = smoothstep(0.18, 0.48, p);
    const fx = lerp(cx - rx * 0.16, cx + rx * 0.52, moveOut);
    const fy = lerp(cy - ry * 0.14, cy - ry * 0.12, moveOut);
    const fr = rx * growth;

    ctx.save();
    ctx.globalAlpha = follicleOpacity;

    // Outer theca vascular rim
    const thecaGrad = ctx.createRadialGradient(
      fx - fr * 0.2,
      fy - fr * 0.2,
      fr * 0.5,
      fx,
      fy,
      fr * 1.12
    );
    thecaGrad.addColorStop(0, "rgba(173, 117, 97, 0.15)");
    thecaGrad.addColorStop(0.78, "rgba(173, 117, 97, 0.58)");
    thecaGrad.addColorStop(1, "rgba(92, 67, 82, 0.45)");
    ctx.fillStyle = thecaGrad;
    ctx.beginPath();
    ctx.arc(fx, fy, fr * 1.09, 0, Math.PI * 2);
    ctx.fill();

    // Fluid-filled antral cavity with glossy specular gradient
    const fluidGrad = ctx.createRadialGradient(
      fx - fr * 0.28,
      fy - fr * 0.3,
      fr * 0.08,
      fx,
      fy,
      fr
    );
    fluidGrad.addColorStop(0, "#FFFFFF");
    fluidGrad.addColorStop(0.45, "#F9ECE3");
    fluidGrad.addColorStop(0.85, "#E2BCAE");
    fluidGrad.addColorStop(1, "#BA887A");
    ctx.fillStyle = fluidGrad;
    ctx.beginPath();
    ctx.arc(fx, fy, fr * 0.94, 0, Math.PI * 2);
    ctx.fill();

    // Soft crescent specular sheen
    ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
    ctx.lineWidth = Math.max(1.2, fr * 0.08);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(fx, fy, fr * 0.76, -2.55, -1.55);
    ctx.stroke();

    // Oocyte inside follicle prior to rupture
    if (p < 0.485) {
      const oocyteX = fx + fr * 0.14;
      const oocyteY = fy - fr * 0.06;
      const oocyteR = Math.max(rx * 0.065, fr * 0.24);
      const cumulusGrad = ctx.createRadialGradient(
        oocyteX,
        oocyteY,
        oocyteR * 0.4,
        oocyteX,
        oocyteY,
        oocyteR * 1.55
      );
      cumulusGrad.addColorStop(0, "rgba(235, 210, 191, 0.95)");
      cumulusGrad.addColorStop(1, "rgba(235, 210, 191, 0)");
      ctx.fillStyle = cumulusGrad;
      ctx.beginPath();
      ctx.arc(oocyteX, oocyteY, oocyteR * 1.55, 0, Math.PI * 2);
      ctx.fill();

      const eggGrad = ctx.createRadialGradient(
        oocyteX - oocyteR * 0.3,
        oocyteY - oocyteR * 0.3,
        oocyteR * 0.1,
        oocyteX,
        oocyteY,
        oocyteR
      );
      eggGrad.addColorStop(0, "#FFFFFF");
      eggGrad.addColorStop(0.55, "#F2DFC9");
      eggGrad.addColorStop(1, "#C98D79");
      ctx.fillStyle = eggGrad;
      ctx.beginPath();
      ctx.arc(oocyteX, oocyteY, oocyteR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(92, 67, 82, 0.5)";
      ctx.lineWidth = Math.max(0.8, rx * 0.01);
      ctx.stroke();
    }

    ctx.restore();
  }

  // Luteal phase: Corpus luteum formation & gradual late regression (0.52 -> 1.0)
  const luteumBuild = smoothstep(0.52, 0.68, p);
  const luteumRegress = smoothstep(0.88, 1.0, p);
  if (luteumBuild > 0.02) {
    const clX = cx + rx * 0.36;
    const clY = cy - ry * 0.04;
    const clR = rx * lerp(0.18, 0.38, luteumBuild) * lerp(1, 0.52, luteumRegress);
    ctx.save();
    ctx.globalAlpha = clamp(luteumBuild, 0, 1);

    // Scalloped golden-apricot endocrine fold shape
    ctx.beginPath();
    const lobes = 11;
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const wave = 1 + 0.15 * Math.sin(a * lobes + 0.5);
      const px = clX + Math.cos(a) * clR * wave;
      const py = clY + Math.sin(a) * clR * wave;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();

    const clGrad = ctx.createRadialGradient(
      clX - clR * 0.2,
      clY - clR * 0.2,
      clR * 0.1,
      clX,
      clY,
      clR * 1.15
    );
    if (luteumRegress < 0.7) {
      clGrad.addColorStop(0, "#F9E2C4");
      clGrad.addColorStop(0.45, "#E0B280");
      clGrad.addColorStop(0.82, "#B97D56");
      clGrad.addColorStop(1, "#7F4D3F");
    } else {
      clGrad.addColorStop(0, "#F5EFEA");
      clGrad.addColorStop(0.55, "#DDD1C8");
      clGrad.addColorStop(1, "#B09D92");
    }
    ctx.fillStyle = clGrad;
    ctx.fill();
    ctx.strokeStyle = "rgba(73, 54, 47, 0.32)";
    ctx.lineWidth = Math.max(1, rx * 0.012);
    ctx.stroke();

    // Central fibrin core
    ctx.fillStyle = luteumRegress < 0.65 ? "rgba(173, 117, 97, 0.55)" : "rgba(255, 252, 249, 0.72)";
    ctx.beginPath();
    ctx.arc(clX, clY, clR * 0.34, 0, Math.PI * 2);
    ctx.fill();

    // Radial luteal micro-capillaries
    ctx.strokeStyle = "rgba(92, 67, 82, 0.28)";
    ctx.lineWidth = Math.max(0.7, rx * 0.008);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.25;
      ctx.beginPath();
      ctx.moveTo(clX + Math.cos(a) * clR * 0.4, clY + Math.sin(a) * clR * 0.4);
      ctx.lineTo(clX + Math.cos(a) * clR * 0.96, clY + Math.sin(a) * clR * 0.96);
      ctx.stroke();
    }

    ctx.restore();
  }

  ctx.restore(); // end stroma clip

  // Ovarian rim border + glossy outer rim highlight
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, -0.06, 0, Math.PI * 2);
  ctx.strokeStyle = highlight ? "#5C4352" : "rgba(73, 54, 47, 0.38)";
  ctx.lineWidth = highlight ? Math.max(2, rx * 0.024) : Math.max(1.2, rx * 0.015);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 252, 249, 0.6)";
  ctx.lineWidth = Math.max(1.4, rx * 0.02);
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * 0.96, ry * 0.93, -0.06, -2.6, -1.05);
  ctx.stroke();
  ctx.restore();

  // Ovulation released oocyte + gentle fluid release outside ovary (0.46 -> 0.62)
  if (p >= 0.46 && p <= 0.66) {
    const t = smoothstep(0.46, 0.64, p);
    const burstFade = 1 - smoothstep(0.52, 0.66, p);
    const releaseX = cx + rx * lerp(0.84, 1.38, t);
    const releaseY = cy - ry * lerp(0.14, 0.22, t) + Math.sin(t * Math.PI) * -ry * 0.1;

    ctx.save();
    // Fluid release puff
    const puff = ctx.createRadialGradient(
      cx + rx * 0.92,
      cy - ry * 0.13,
      rx * 0.02,
      cx + rx * 0.96,
      cy - ry * 0.13,
      rx * 0.34
    );
    puff.addColorStop(0, `rgba(255, 252, 249, ${0.72 * burstFade})`);
    puff.addColorStop(0.5, `rgba(235, 210, 191, ${0.38 * burstFade})`);
    puff.addColorStop(1, "rgba(235, 210, 191, 0)");
    ctx.fillStyle = puff;
    ctx.beginPath();
    ctx.arc(cx + rx * 0.95, cy - ry * 0.13, rx * 0.34, 0, Math.PI * 2);
    ctx.fill();

    // Released oocyte with halo
    const eggR = rx * 0.1;
    const halo = ctx.createRadialGradient(releaseX, releaseY, eggR * 0.6, releaseX, releaseY, eggR * 2.1);
    halo.addColorStop(0, `rgba(255, 252, 249, ${0.95 * (1 - t * 0.35)})`);
    halo.addColorStop(0.6, `rgba(200, 155, 150, ${0.42 * (1 - t * 0.45)})`);
    halo.addColorStop(1, "rgba(200, 155, 150, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(releaseX, releaseY, eggR * 2.1, 0, Math.PI * 2);
    ctx.fill();

    const eggGrad = ctx.createRadialGradient(
      releaseX - eggR * 0.3,
      releaseY - eggR * 0.3,
      eggR * 0.1,
      releaseX,
      releaseY,
      eggR
    );
    eggGrad.addColorStop(0, "#FFFFFF");
    eggGrad.addColorStop(0.55, "#F2DFC9");
    eggGrad.addColorStop(1, "#B87A65");
    ctx.globalAlpha = 1 - smoothstep(0.6, 0.66, p);
    ctx.fillStyle = eggGrad;
    ctx.beginPath();
    ctx.arc(releaseX, releaseY, eggR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(73, 54, 47, 0.45)";
    ctx.lineWidth = Math.max(0.9, rx * 0.01);
    ctx.stroke();
    ctx.restore();
  }

  if (showLabels) {
    ctx.save();
    ctx.font = `600 ${Math.max(9.5, Math.round(rx * 0.125))}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillStyle = "#49362F";
    const statusText =
      p < 0.18
        ? "Resting follicles"
        : p < 0.46
          ? "Maturing follicle"
          : p < 0.56
            ? "Ovulation (release)"
            : p < 0.88
              ? "Corpus luteum"
              : "Luteal regression";
    ctx.fillText(statusText, cx, cy + ry * 1.18);
    ctx.restore();
  }
}

function drawEndometrialCrossSection(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  progress: number,
  showLabels: boolean,
  highlight: boolean
) {
  const p = ((progress % 1) + 1) % 1;
  const thickness = getIllustrativeLiningThickness(p);

  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, Math.min(18, w * 0.07));
  ctx.save();
  if (highlight) {
    ctx.shadowColor = "rgba(92, 67, 82, 0.25)";
    ctx.shadowBlur = 18;
  }
  ctx.fillStyle = "#FBF7F3";
  ctx.fill();
  ctx.restore();
  ctx.clip();

  // Soft uterine cavity atmospheric top space
  const cavityGrad = ctx.createLinearGradient(x, y, x, y + h);
  cavityGrad.addColorStop(0, "#FAF4EF");
  cavityGrad.addColorStop(0.6, "#F3E8DE");
  cavityGrad.addColorStop(1, "#E4CEC0");
  ctx.fillStyle = cavityGrad;
  ctx.fillRect(x, y, w, h);

  const myoH = h * 0.22;
  const basalisH = h * 0.1;
  const maxFuncH = h * 0.5;
  const funcH = Math.max(h * 0.06, maxFuncH * thickness);

  const myoY = y + h - myoH;
  const basalisY = myoY - basalisH;
  const funcTopY = basalisY - funcH;

  // Functionalis layer (dynamic endometrial lining)
  const funcGrad = ctx.createLinearGradient(x, funcTopY, x, basalisY);
  funcGrad.addColorStop(0, p < 0.18 ? "#BD7B70" : "#D69E92");
  funcGrad.addColorStop(0.55, "#C5897D");
  funcGrad.addColorStop(1, "#A86C61");
  ctx.fillStyle = funcGrad;

  ctx.beginPath();
  ctx.moveTo(x - 4, basalisY + 4);
  ctx.lineTo(x - 4, funcTopY);
  const surfaceWaves = 6;
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const px = x + t * (w + 8) - 4;
    const ripple = Math.sin(t * Math.PI * surfaceWaves + p * 6) * (p < 0.18 ? 4.5 : 2.5);
    ctx.lineTo(px, funcTopY + ripple);
  }
  ctx.lineTo(x + w + 4, basalisY + 4);
  ctx.closePath();
  ctx.fill();

  // Top mucosal specular rim
  ctx.strokeStyle = p < 0.18 ? "rgba(116, 62, 58, 0.5)" : "rgba(255, 245, 238, 0.65)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const px = x + t * w;
    const ripple = Math.sin(t * Math.PI * surfaceWaves + p * 6) * (p < 0.18 ? 4.5 : 2.5);
    if (i === 0) ctx.moveTo(px, funcTopY + ripple);
    else ctx.lineTo(px, funcTopY + ripple);
  }
  ctx.stroke();

  // Endometrial tubular glands (elongate and coil during secretory luteal phase)
  const glandCount = 5;
  const coiling = smoothstep(0.46, 0.8, p);
  ctx.strokeStyle = "rgba(255, 244, 236, 0.68)";
  ctx.lineWidth = Math.max(2, w * 0.015);
  ctx.lineCap = "round";
  for (let i = 0; i < glandCount; i++) {
    const gx = x + ((i + 0.5) / glandCount) * w;
    ctx.beginPath();
    const steps = 16;
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const py = lerp(funcTopY + 5, basalisY + basalisH * 0.25, f);
      const amp = (1.5 + coiling * 6.5) * Math.sin(f * Math.PI);
      const px = gx + Math.sin(f * Math.PI * (2 + coiling * 3)) * amp;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // Spiral arteries (warm plum-terracotta vascular supply growing upward)
  ctx.strokeStyle = "rgba(92, 67, 82, 0.45)";
  ctx.lineWidth = Math.max(1.2, w * 0.008);
  for (let i = 0; i < glandCount - 1; i++) {
    const ax = x + ((i + 1) / glandCount) * w;
    ctx.beginPath();
    const reach = lerp(basalisY, funcTopY + 8, smoothstep(0.14, 0.72, p));
    for (let s = 0; s <= 18; s++) {
      const f = s / 18;
      const py = lerp(myoY + myoH * 0.35, reach, f);
      const px = ax + Math.sin(f * Math.PI * 5.5) * (2.5 + coiling * 3.5);
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // Menstrual shedding droplets drifting gently off the functionalis surface
  if (p < 0.2) {
    const shedFade = 1 - smoothstep(0.14, 0.2, p);
    for (let i = 0; i < 14; i++) {
      const seed = (i * 37) % 100;
      const px = x + (seed / 100) * w;
      const drift = ((p * 8.5 + i * 0.17) % 1);
      const py = funcTopY - 4 - drift * h * 0.28;
      const r = 2 + (i % 3) * 1.4;
      ctx.fillStyle = `rgba(148, 72, 68, ${(0.58 - drift * 0.42) * shedFade})`;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Basalis layer (permanent anchor layer)
  const basalisGrad = ctx.createLinearGradient(x, basalisY, x, myoY);
  basalisGrad.addColorStop(0, "#9E665C");
  basalisGrad.addColorStop(1, "#7F4F48");
  ctx.fillStyle = basalisGrad;
  ctx.fillRect(x, basalisY, w, basalisH + 2);

  // Myometrium (smooth muscle wall)
  const myoGrad = ctx.createLinearGradient(x, myoY, x, y + h);
  myoGrad.addColorStop(0, "#6E4742");
  myoGrad.addColorStop(1, "#49362F");
  ctx.fillStyle = myoGrad;
  ctx.fillRect(x, myoY, w, myoH + 2);

  // Subtle muscle fiber striation lines
  ctx.strokeStyle = "rgba(235, 210, 191, 0.14)";
  ctx.lineWidth = 1.2;
  for (let i = 1; i <= 3; i++) {
    const fy = myoY + (i / 4) * myoH;
    ctx.beginPath();
    ctx.moveTo(x, fy);
    ctx.bezierCurveTo(x + w * 0.3, fy - 3, x + w * 0.7, fy + 3, x + w, fy);
    ctx.stroke();
  }

  if (showLabels) {
    ctx.font = `600 ${Math.max(9.5, Math.round(w * 0.042))}px system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = "#49362F";
    ctx.textAlign = "left";
    const stageTxt =
      p < 0.18
        ? "Shedding functionalis"
        : p < 0.48
          ? "Rebuilding (proliferative)"
          : p < 0.86
            ? "Thickened (secretory)"
            : "Late-luteal thinning";
    ctx.fillText(stageTxt, x + 12, y + 18);

    ctx.fillStyle = "rgba(255, 252, 249, 0.85)";
    ctx.font = `500 ${Math.max(8.5, Math.round(w * 0.036))}px system-ui, -apple-system, sans-serif`;
    ctx.fillText("Basalis", x + 10, basalisY + basalisH * 0.68);
    ctx.fillText("Myometrium", x + 10, myoY + myoH * 0.62);
  }

  ctx.restore();

  // Crisp frame outline
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, Math.min(18, w * 0.07));
  ctx.strokeStyle = highlight ? "#5C4352" : "#E5D9CF";
  ctx.lineWidth = highlight ? 2 : 1.3;
  ctx.stroke();
  ctx.restore();
}

export function AnatomyMotionStage({
  progress,
  mode = "paired",
  ariaLabel,
  compact = false,
  showLabels = true,
  focusTarget = "none",
}: AnatomyMotionStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssWidth = canvas.clientWidth || (compact ? 280 : 640);
    const cssHeight = canvas.clientHeight || (compact ? 175 : 260);
    const targetW = Math.round(cssWidth * dpr);
    const targetH = Math.round(cssHeight * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    drawSoftStudioBackdrop(ctx, cssWidth, cssHeight);

    const ovaryHL =
      focusTarget === "ovary" ||
      focusTarget === "follicle" ||
      focusTarget === "corpus-luteum";
    const liningHL = focusTarget === "lining";

    if (mode === "ovary") {
      const rx = Math.min(cssWidth * 0.28, cssHeight * 0.56);
      const ry = rx * 0.64;
      drawOvaryCrossSection(
        ctx,
        cssWidth * 0.44,
        cssHeight * 0.47,
        rx,
        ry,
        progress,
        showLabels,
        ovaryHL
      );
    } else if (mode === "lining") {
      const pad = compact ? 14 : 22;
      drawEndometrialCrossSection(
        ctx,
        pad,
        pad,
        cssWidth - pad * 2,
        cssHeight - pad * 2,
        progress,
        showLabels,
        liningHL
      );
    } else {
      // Paired view: side-by-side on wider widths, stacked nicely on narrow
      const pad = compact ? 10 : 20;
      const isNarrow = cssWidth < 460;
      if (isNarrow) {
        const rx = Math.min(cssWidth * 0.25, cssHeight * 0.24);
        const ry = rx * 0.62;
        drawOvaryCrossSection(
          ctx,
          cssWidth * 0.42,
          cssHeight * 0.28,
          rx,
          ry,
          progress,
          showLabels,
          ovaryHL
        );
        drawEndometrialCrossSection(
          ctx,
          pad,
          cssHeight * 0.56,
          cssWidth - pad * 2,
          cssHeight * 0.39,
          progress,
          showLabels,
          liningHL
        );
      } else {
        const splitX = cssWidth * 0.52;
        const rx = Math.min((splitX - pad) * 0.36, cssHeight * 0.48);
        const ry = rx * 0.65;
        drawOvaryCrossSection(
          ctx,
          splitX * 0.45,
          cssHeight * 0.47,
          rx,
          ry,
          progress,
          showLabels,
          ovaryHL
        );
        drawEndometrialCrossSection(
          ctx,
          splitX + 8,
          pad,
          cssWidth - splitX - pad - 8,
          cssHeight - pad * 2,
          progress,
          showLabels,
          liningHL
        );
      }
    }

    ctx.restore();
  }, [progress, mode, compact, showLabels, focusTarget]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={ariaLabel}
      className={`block w-full rounded-2xl border border-[#E5D9CF] bg-[#F4EEE7] ${
        compact ? "h-[168px]" : "h-[245px] sm:h-[268px]"
      }`}
    />
  );
}
