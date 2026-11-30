"use client";

import { useEffect, useRef } from "react";

interface WaveStream {
  yBase: number;
  amp: number;
  freq: number;
  phase: number;
  xStart: number;
  xEnd: number;
  speed: number;
  color: string;
  width: number;
  dash: number;
  gap: number;
}

interface EddyCurl {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  turns: number;
  dir: 1 | -1;
  tilt: number;
  phase: number;
  speed: number;
  layers: { color: string; width: number; scale: number; dash: number; gap: number }[];
}

interface RingStar {
  x: number;
  y: number;
  r: number;
  rings: number;
  hue: "gold" | "ivory" | "azure";
  phase: number;
  isMoon?: boolean;
}

// Sweeping Van Gogh S-wave wind streams across the mid/upper sky (avoiding headline glare)
const WAVE_STREAMS: WaveStream[] = [
  { yBase: 0.28, amp: 0.048, freq: 1.9, phase: 0.3, xStart: 0.28, xEnd: 0.96, speed: 0.16, color: "rgba(59, 130, 246, 0.34)", width: 5.2, dash: 18, gap: 9 },
  { yBase: 0.295, amp: 0.045, freq: 1.9, phase: 0.45, xStart: 0.30, xEnd: 0.94, speed: 0.18, color: "rgba(147, 197, 253, 0.34)", width: 3.4, dash: 14, gap: 8 },
  { yBase: 0.312, amp: 0.042, freq: 1.9, phase: 0.58, xStart: 0.32, xEnd: 0.92, speed: 0.20, color: "rgba(254, 240, 138, 0.24)", width: 2.6, dash: 12, gap: 10 },
  { yBase: 0.21, amp: 0.035, freq: 2.2, phase: 1.4, xStart: 0.36, xEnd: 0.96, speed: 0.14, color: "rgba(96, 165, 250, 0.28)", width: 4.4, dash: 16, gap: 10 },
  { yBase: 0.225, amp: 0.032, freq: 2.2, phase: 1.55, xStart: 0.38, xEnd: 0.92, speed: 0.15, color: "rgba(191, 219, 254, 0.28)", width: 2.8, dash: 13, gap: 9 },
  // Gentle horizon breeze ribbon just above the distant mountain ridge
  { yBase: 0.395, amp: 0.022, freq: 2.4, phase: 2.2, xStart: 0.26, xEnd: 0.98, speed: 0.12, color: "rgba(56, 189, 248, 0.24)", width: 3.8, dash: 20, gap: 11 },
  { yBase: 0.41, amp: 0.019, freq: 2.4, phase: 2.4, xStart: 0.30, xEnd: 0.95, speed: 0.14, color: "rgba(253, 230, 138, 0.20)", width: 2.4, dash: 15, gap: 12 },
];

// Twin organic Starry Night impasto eddies nestled in the right/center-right sky
const EDDIES: EddyCurl[] = [
  {
    cx: 0.53,
    cy: 0.26,
    rx: 0.115,
    ry: 0.072,
    turns: 1.85,
    dir: 1,
    tilt: -0.18,
    phase: 0.4,
    speed: 0.22,
    layers: [
      { color: "rgba(37, 99, 235, 0.42)", width: 5.5, scale: 1.05, dash: 16, gap: 8 },
      { color: "rgba(125, 211, 252, 0.40)", width: 3.4, scale: 0.94, dash: 13, gap: 7 },
      { color: "rgba(254, 240, 138, 0.30)", width: 2.4, scale: 0.80, dash: 10, gap: 9 },
    ],
  },
  {
    cx: 0.68,
    cy: 0.31,
    rx: 0.082,
    ry: 0.052,
    turns: 1.7,
    dir: -1,
    tilt: 0.15,
    phase: 1.9,
    speed: 0.26,
    layers: [
      { color: "rgba(59, 130, 246, 0.38)", width: 4.8, scale: 1.04, dash: 14, gap: 8 },
      { color: "rgba(191, 219, 254, 0.36)", width: 3.0, scale: 0.90, dash: 11, gap: 7 },
      { color: "rgba(253, 224, 71, 0.26)", width: 2.2, scale: 0.76, dash: 9, gap: 8 },
    ],
  },
];

// Concentric painterly stars & crescent moon (placed clear of the left headline block)
const RING_STARS: RingStar[] = [
  { x: 0.41, y: 0.14, r: 19, rings: 2, hue: "ivory", phase: 1.4 },
  { x: 0.59, y: 0.13, r: 22, rings: 3, hue: "gold", phase: 2.1 },
  { x: 0.74, y: 0.24, r: 16, rings: 2, hue: "azure", phase: 0.9 },
  { x: 0.47, y: 0.36, r: 15, rings: 2, hue: "ivory", phase: 2.8 },
  { x: 0.85, y: 0.17, r: 34, rings: 4, hue: "gold", phase: 0.0, isMoon: true },
];

/**
 * StarryNightOverlay — optional Van Gogh "Starry Night" theme mode toggled
 * inside Sky options. Renders lightweight animated impasto brushstroke wind
 * streams, organic eddies, concentric haloed stars, and a glowing golden
 * crescent moon strictly across the upper sky.
 */
export function StarryNightOverlay({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    document.documentElement.dataset.starry = active ? "true" : "false";
    return () => {
      document.documentElement.dataset.starry = "false";
    };
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = Math.round(window.innerHeight * 0.62);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
    };
    resize();
    window.addEventListener("resize", resize);

    let last = 0;
    const draw = (now: number) => {
      if (!reduced) raf = requestAnimationFrame(draw);
      if (!reduced && now - last < 34) return;
      last = now;
      const t = reduced ? 0 : now * 0.001;
      const vh = window.innerHeight;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Deep Prussian-cobalt painterly glaze fading smoothly above horizon
      const skyWash = ctx.createLinearGradient(0, 0, 0, h);
      skyWash.addColorStop(0, "rgba(11, 29, 82, 0.50)");
      skyWash.addColorStop(0.62, "rgba(18, 48, 120, 0.28)");
      skyWash.addColorStop(1, "rgba(18, 48, 120, 0)");
      ctx.fillStyle = skyWash;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.lineCap = "round";

      // 1. Flowing Van Gogh S-wave impasto wind streams
      for (const s of WAVE_STREAMS) {
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.width;
        ctx.setLineDash([s.dash, s.gap]);
        ctx.lineDashOffset = -(t * 24 * s.speed);
        ctx.beginPath();
        const steps = 44;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = (s.xStart + (s.xEnd - s.xStart) * u) * w;
          const wave =
            Math.sin(u * Math.PI * 2 * s.freq + s.phase + t * s.speed * 0.6) * s.amp +
            Math.cos(u * Math.PI * 4.2 - s.phase * 0.7) * (s.amp * 0.24);
          const y = (s.yBase + wave) * vh;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // 2. Twin organic Archimedes eddies with layered impasto dashes
      for (const ed of EDDIES) {
        const cx = ed.cx * w;
        const cy = ed.cy * vh;
        const cosT = Math.cos(ed.tilt);
        const sinT = Math.sin(ed.tilt);

        for (let li = 0; li < ed.layers.length; li++) {
          const ly = ed.layers[li];
          ctx.strokeStyle = ly.color;
          ctx.lineWidth = ly.width;
          ctx.setLineDash([ly.dash, ly.gap]);
          ctx.lineDashOffset = -ed.dir * t * 22 * ed.speed + li * 9;
          ctx.beginPath();
          const steps = 48;
          for (let i = 0; i <= steps; i++) {
            const u = i / steps;
            const ang = ed.phase + ed.dir * (u * Math.PI * 2 * ed.turns + t * ed.speed * 0.5) + li * 0.22;
            const r = (0.14 + 0.86 * Math.pow(u, 0.92)) * ly.scale;
            const lx = Math.cos(ang) * ed.rx * w * r;
            const lyy = Math.sin(ang) * ed.ry * vh * r;
            const px = cx + lx * cosT - lyy * sinT;
            const py = cy + lx * sinT + lyy * cosT;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      }

      // 3. Concentric painterly haloed stars & seamless golden crescent moon
      for (const s of RING_STARS) {
        const sx = s.x * w;
        const sy = s.y * vh;
        const pulse = 1 + Math.sin(t * 1.4 + s.phase) * 0.05;

        const coreColor =
          s.hue === "gold"
            ? "rgba(254, 240, 138, 0.90)"
            : s.hue === "ivory"
              ? "rgba(254, 249, 195, 0.82)"
              : "rgba(186, 230, 253, 0.80)";
        const haloColor =
          s.hue === "gold"
            ? "rgba(251, 191, 36, 0.28)"
            : s.hue === "ivory"
              ? "rgba(254, 240, 138, 0.22)"
              : "rgba(125, 211, 252, 0.22)";

        // Soft warm luminous aureole (unbroken behind the crescent moon!)
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, s.r * 2.1 * pulse);
        g.addColorStop(0, coreColor);
        g.addColorStop(0.32, haloColor);
        g.addColorStop(1, "rgba(251, 191, 36, 0)");
        ctx.fillStyle = g;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(sx, sy, s.r * 2.1 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Concentric broken impasto brushstroke rings
        for (let k = 1; k <= s.rings; k++) {
          const rr = s.r * (0.44 + k * 0.34) * pulse;
          ctx.strokeStyle = k === 1 ? coreColor : haloColor;
          ctx.lineWidth = s.isMoon ? 3.0 : 2.1;
          ctx.setLineDash([7 + k * 3, 6 + k * 2]);
          ctx.lineDashOffset = (k % 2 === 0 ? 1 : -1) * t * 9;
          ctx.beginPath();
          ctx.arc(sx, sy, rr, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Pure vector golden crescent moon (no destination-out hole in the halo!)
        ctx.setLineDash([]);
        if (s.isMoon) {
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(-0.32);
          ctx.fillStyle = "rgba(254, 243, 158, 0.98)";
          ctx.beginPath();
          ctx.arc(0, 0, 14, -Math.PI * 0.52, Math.PI * 0.52, false);
          ctx.quadraticCurveTo(4, 0, 0, -14);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = "#fefce8";
          ctx.beginPath();
          ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    };

    draw(performance.now());
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full pointer-events-none z-[1] transition-opacity duration-700"
      style={{
        height: "62vh",
        opacity: active ? 0.92 : 0,
        mixBlendMode: "screen",
      }}
      aria-hidden="true"
    />
  );
}
