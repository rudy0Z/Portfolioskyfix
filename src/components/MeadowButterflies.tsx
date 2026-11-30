"use client";

import { useEffect, useRef } from "react";
import { useSkyTime } from "@/lib/useTimeOfDay";

interface GlowButterfly {
  x0: number;
  y0: number;
  rx: number;
  ry: number;
  speed: number;
  flapSpeed: number;
  size: number;
  phase: number;
  hue: number;
}

// 6 delicate bioluminescent periwinkle-blue butterflies drifting softly above the night meadow
const GLOW_BUTTERFLIES: GlowButterfly[] = [
  { x0: 0.21, y0: 0.59, rx: 0.055, ry: 0.032, speed: 0.25, flapSpeed: 6.2, size: 12.2, phase: 0.4, hue: 214 },
  { x0: 0.37, y0: 0.56, rx: 0.048, ry: 0.026, speed: 0.22, flapSpeed: 5.7, size: 10.6, phase: 2.1, hue: 224 },
  { x0: 0.48, y0: 0.67, rx: 0.064, ry: 0.034, speed: 0.24, flapSpeed: 6.1, size: 13.4, phase: 3.9, hue: 212 },
  { x0: 0.72, y0: 0.58, rx: 0.054, ry: 0.028, speed: 0.27, flapSpeed: 6.8, size: 11.8, phase: 1.2, hue: 220 },
  { x0: 0.83, y0: 0.68, rx: 0.046, ry: 0.026, speed: 0.21, flapSpeed: 5.5, size: 10.4, phase: 5.0, hue: 216 },
  { x0: 0.30, y0: 0.74, rx: 0.044, ry: 0.024, speed: 0.23, flapSpeed: 6.5, size: 9.8, phase: 2.8, hue: 228 },
];

/**
 * MeadowButterflies — delicate bioluminescent periwinkle-blue butterflies
 * fluttering above the hero meadow after dusk (or when Violet garden / Night
 * preview is enabled). Rendered inside the hero stage so they stay grounded
 * to the meadow and lift cleanly with the hero mist handoff.
 */
export function MeadowButterflies({ forceActive = false }: { forceActive?: boolean }) {
  const t = useSkyTime();
  const active = forceActive || t >= 20.0 || t <= 4.8;
  const canvasRef = useRef<HTMLCanvasElement>(null);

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
      w = canvas.clientWidth || window.innerWidth;
      h = canvas.clientHeight || window.innerHeight;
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

      const sec = reduced ? 12 : now * 0.001;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      for (const b of GLOW_BUTTERFLIES) {
        const ang = sec * b.speed + b.phase;
        const bx = (b.x0 + Math.sin(ang) * b.rx + Math.cos(ang * 0.53) * b.rx * 0.35) * w;
        const by = (b.y0 + Math.sin(ang * 1.45 + 0.7) * b.ry) * h;

        const vx = Math.cos(ang) * b.rx - Math.sin(ang * 0.53) * b.rx * 0.18;
        const tilt =
          Math.atan2(Math.cos(ang * 1.45 + 0.7) * 0.25, Math.abs(vx) + 0.04) * 0.45 +
          (vx >= 0 ? -0.18 : 0.18);
        const flap = 0.24 + 0.76 * Math.abs(Math.sin(sec * b.flapSpeed + b.phase));
        const pulse = 0.8 + 0.2 * Math.sin(sec * 1.8 + b.phase);
        const s = b.size;

        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(tilt);

        // Soft bioluminescent periwinkle-cyan aura
        const aura = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 2.8);
        aura.addColorStop(0, `hsla(${b.hue}, 96%, 84%, ${(0.42 * pulse).toFixed(3)})`);
        aura.addColorStop(0.48, `hsla(${b.hue + 10}, 94%, 70%, ${(0.16 * pulse).toFixed(3)})`);
        aura.addColorStop(1, `hsla(${b.hue + 14}, 90%, 60%, 0)`);
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, s * 2.8, 0, Math.PI * 2);
        ctx.fill();

        // Translucent glowing wings (left & right forewing + hindwing)
        const wingFill = `hsla(${b.hue}, 96%, 86%, ${(0.82 * pulse).toFixed(3)})`;
        const wingInner = `hsla(${b.hue - 10}, 100%, 95%, ${(0.92 * pulse).toFixed(3)})`;

        for (const side of [-1, 1]) {
          ctx.save();
          ctx.scale(side * flap, 1);

          // Upper forewing
          ctx.fillStyle = wingFill;
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.05);
          ctx.bezierCurveTo(s * 0.56, -s * 0.94, s * 1.42, -s * 0.56, s * 0.98, s * 0.08);
          ctx.bezierCurveTo(s * 0.62, s * 0.22, s * 0.22, s * 0.12, 0, 0);
          ctx.closePath();
          ctx.fill();

          // Lower hindwing
          ctx.fillStyle = wingInner;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.05);
          ctx.bezierCurveTo(s * 0.52, s * 0.06, s * 0.92, s * 0.42, s * 0.58, s * 0.72);
          ctx.bezierCurveTo(s * 0.28, s * 0.82, s * 0.06, s * 0.44, 0, s * 0.22);
          ctx.closePath();
          ctx.fill();

          ctx.restore();
        }

        // Slender luminous body + delicate antennae
        ctx.fillStyle = `rgba(240, 249, 255, ${(0.94 * pulse).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(0, s * 0.08, s * 0.1, s * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(210, 236, 255, ${(0.55 * pulse).toFixed(3)})`;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(-s * 0.04, -s * 0.26);
        ctx.quadraticCurveTo(-s * 0.2, -s * 0.62, -s * 0.32, -s * 0.68);
        ctx.moveTo(s * 0.04, -s * 0.26);
        ctx.quadraticCurveTo(s * 0.2, -s * 0.62, s * 0.32, -s * 0.68);
        ctx.stroke();

        ctx.restore();
      }
    };

    draw(performance.now());
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-[2]"
      style={{ mixBlendMode: "screen" }}
      aria-hidden="true"
    />
  );
}
