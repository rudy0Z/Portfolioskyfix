import { useEffect, useState, useCallback, useRef } from "react";
import { useSkyTime } from "@/lib/useTimeOfDay";

interface ShootingStar {
  id: number;
  startX: number;
  startY: number;
  length: number;
  angle: number;
  speed: number;
  opacity: number;
}

interface DistantLantern {
  x0: number;
  y0: number;
  size: number;
  riseSpeed: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  flicker: number;
}

// 7 very distant, sparse warm amber sky lanterns tucked far into the upper-right sky
// so they never intrude on the hero typography or foreground meadow.
const DISTANT_LANTERNS: DistantLantern[] = [
  { x0: 0.57, y0: 0.36, size: 2.5, riseSpeed: 0.0042, swayAmp: 0.011, swayFreq: 0.35, phase: 0.4, flicker: 1.9 },
  { x0: 0.64, y0: 0.24, size: 3.1, riseSpeed: 0.0048, swayAmp: 0.013, swayFreq: 0.28, phase: 1.7, flicker: 2.3 },
  { x0: 0.71, y0: 0.42, size: 2.8, riseSpeed: 0.0038, swayAmp: 0.009, swayFreq: 0.41, phase: 2.9, flicker: 1.7 },
  { x0: 0.77, y0: 0.19, size: 2.3, riseSpeed: 0.0034, swayAmp: 0.010, swayFreq: 0.32, phase: 4.1, flicker: 2.6 },
  { x0: 0.83, y0: 0.33, size: 3.4, riseSpeed: 0.0051, swayAmp: 0.014, swayFreq: 0.26, phase: 0.9, flicker: 2.1 },
  { x0: 0.88, y0: 0.14, size: 2.2, riseSpeed: 0.0032, swayAmp: 0.008, swayFreq: 0.39, phase: 5.2, flicker: 1.8 },
  { x0: 0.92, y0: 0.45, size: 2.6, riseSpeed: 0.0041, swayAmp: 0.011, swayFreq: 0.31, phase: 3.4, flicker: 2.4 },
];

export function CelestialNight({
  forceAurora = false,
  forceNight = false,
}: {
  forceAurora?: boolean;
  forceNight?: boolean;
}) {
  const t = useSkyTime();
  // Night is between 21:30 (21.5) and 04:30 (4.5); deep twilight ambient starts at 20:12
  const isNightTime = forceNight || t >= 21.5 || t <= 4.5;
  const isNightAmbient = forceNight || t >= 20.2 || t <= 4.8;
  const isAuroraActive = forceAurora || (isNightTime && (t >= 23.5 || t <= 3.5));

  const [stars, setStars] = useState<ShootingStar[]>([]);
  const ambientCanvasRef = useRef<HTMLCanvasElement>(null);

  const spawnShootingStar = useCallback(() => {
    const star: ShootingStar = {
      id: Date.now() + Math.random(),
      startX: 15 + Math.random() * 70, // percent
      startY: 5 + Math.random() * 25, // percent
      length: 120 + Math.random() * 100, // px
      angle: 25 + Math.random() * 20, // deg
      speed: 0.6 + Math.random() * 0.4,
      opacity: 0.8 + Math.random() * 0.2,
    };
    setStars((prev) => [...prev, star]);

    setTimeout(() => {
      setStars((prev) => prev.filter((s) => s.id !== star.id));
    }, 1200);
  }, []);

  // Listen to manual dev event
  useEffect(() => {
    const onTrigger = () => spawnShootingStar();
    window.addEventListener("spawnshootingstar", onTrigger);
    return () => window.removeEventListener("spawnshootingstar", onTrigger);
  }, [spawnShootingStar]);

  // Periodic shooting stars in night hours
  useEffect(() => {
    if (!isNightTime) return;
    const interval = setInterval(() => {
      if (Math.random() < 0.6) {
        spawnShootingStar();
      }
    }, 18000);
    return () => clearInterval(interval);
  }, [isNightTime, spawnShootingStar]);

  // Ambient night canvas: very distant sky lanterns + luminous blue meadow butterflies
  useEffect(() => {
    if (!isNightAmbient) return;
    const canvas = ambientCanvasRef.current;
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
      h = window.innerHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
    };
    resize();
    window.addEventListener("resize", resize);

    let last = 0;
    const draw = (now: number) => {
      if (!reduced) raf = requestAnimationFrame(draw);
      if (!reduced && now - last < 34) return; // ~29fps cap for quiet CPU/GPU footprint
      last = now;

      const sec = reduced ? 12 : now * 0.001;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // 1. Very distant floating warm-amber sky lanterns (far background upper sky)
      for (const l of DISTANT_LANTERNS) {
        const ySpan = 0.46;
        const yNorm = ((l.y0 - sec * l.riseSpeed) % ySpan + ySpan) % ySpan + 0.04;
        const xNorm = l.x0 + Math.sin(sec * l.swayFreq + l.phase) * l.swayAmp;
        const lx = xNorm * w;
        const ly = yNorm * h;
        // Fade gently near top edge and near horizon so lanterns enter/exit seamlessly
        const edgeFade = Math.min(1, (yNorm - 0.035) / 0.09, (0.50 - yNorm) / 0.11);
        if (edgeFade <= 0.02) continue;

        const flicker = 0.84 + 0.16 * Math.sin(sec * l.flicker + l.phase * 2.1);
        const alpha = Math.max(0, edgeFade * flicker * 0.82);

        // Soft warm radial glow
        const haloR = l.size * 5.2;
        const grad = ctx.createRadialGradient(lx, ly, 0, lx, ly, haloR);
        grad.addColorStop(0, `rgba(255, 224, 152, ${(alpha * 0.72).toFixed(3)})`);
        grad.addColorStop(0.38, `rgba(251, 168, 72, ${(alpha * 0.28).toFixed(3)})`);
        grad.addColorStop(1, "rgba(251, 146, 60, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(lx, ly, haloR, 0, Math.PI * 2);
        ctx.fill();

        // Tiny glowing paper lantern capsule
        ctx.fillStyle = `rgba(255, 240, 198, ${(alpha * 0.92).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(lx, ly, l.size * 0.62, l.size * 0.88, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    draw(performance.now());
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [isNightAmbient]);

  if (!isNightAmbient && !forceAurora) return null;

  return (
    <div className="celestial-night-root fixed inset-0 pointer-events-none z-[1] overflow-hidden">
      {/* ============================================================== */}
      {/* ATMOSPHERIC NORTHERN AURORA BOREALIS RIBBONS                   */}
      {/* ============================================================== */}
      {isAuroraActive && (
        <div className="aurora-curtains absolute top-0 inset-x-0 h-[45vh] opacity-55 mix-blend-screen transition-opacity duration-1000">
          {/* Soft Emerald Primary Ribbon (zero-blur radial gradient) */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(62% 55% at 50% 24%, rgba(16, 185, 129, 0.22) 0%, rgba(16, 185, 129, 0.06) 52%, transparent 80%)",
            }}
          />
          {/* Soft Violet / Indigo Secondary Ribbon */}
          <div
            className="absolute -top-8 inset-x-0 h-[36vh]"
            style={{
              background:
                "radial-gradient(58% 60% at 32% 30%, rgba(139, 92, 246, 0.18) 0%, transparent 74%)",
            }}
          />
          {/* Soft Cyan Ionized Shimmer */}
          <div
            className="absolute top-4 inset-x-0 h-[28vh]"
            style={{
              background:
                "radial-gradient(46% 54% at 68% 36%, rgba(6, 182, 212, 0.14) 0%, transparent 72%)",
            }}
          />
        </div>
      )}

      {/* ============================================================== */}
      {/* FAR-BACKGROUND SKY LANTERNS & LUMINOUS BLUE MEADOW BUTTERFLIES */}
      {/* ============================================================== */}
      {isNightAmbient && (
        <canvas
          ref={ambientCanvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        />
      )}

      {/* ============================================================== */}
      {/* SHOOTING STAR STREAKS                                          */}
      {/* ============================================================== */}
      {stars.map((s) => (
        <div
          key={s.id}
          className="absolute pointer-events-none"
          style={{
            left: `${s.startX}%`,
            top: `${s.startY}%`,
            transform: `rotate(${s.angle}deg)`,
          }}
        >
          {/* Ionized Meteor Head & Plasma Tail */}
          <div
            className="h-[2px] bg-gradient-to-r from-white via-cyan-300 to-transparent animate-shooting-star"
            style={{
              width: `${s.length}px`,
              opacity: s.opacity,
            }}
          />
        </div>
      ))}
    </div>
  );
}

