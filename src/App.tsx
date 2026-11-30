"use client";

import { Suspense, lazy, useEffect, useState } from "react";
import { RouterProvider, useRoute } from "@/router/Router";
import { CodedSky, type SkyVariant } from "@/sky/CodedSky";
import { Header } from "@/components/Header";
import { CelestialNight } from "@/components/CelestialNight";
import { StarryNightOverlay } from "@/components/StarryNightOverlay";
import { ThermalSkyClock } from "@/sky/ThermalSkyClock";

// Homepage Critical Path Components
import { Hero } from "@/sections/Hero";
import { StackingProjects } from "@/sections/StackingProjects";
import { SiteFooter } from "@/sections/SiteFooter";
import { TypeGardenLoader } from "@/components/TypeGardenLoader";
import { useReveal } from "@/lib/useReveal";
import { getSkyTime, glideSkyTime, setSkyTime } from "@/lib/useTimeOfDay";
import { Link } from "@/router/Router";

// Flip to true when individual case study pages are ready to go live
const CASE_STUDIES_LIVE = false;

// Route-split Page Views (keeps initial homepage bundle fast & warning-free)
const CaseStudyPage = lazy(() =>
  import("@/pages/CaseStudyPage").then((m) => ({ default: m.CaseStudyPage })),
);
const NotFoundPage = lazy(() =>
  import("@/pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })),
);

function PortfolioContent() {
  const { path } = useRoute();
  const [variant] = useState<SkyVariant>("volumetric");
  const [clockSize, setClockSize] = useState<"thumbnail" | "full">("thumbnail");
  // Remounting the TypeGarden loader replays the bloom (nav wordmark double-click).
  const [bloomKey, setBloomKey] = useState(0);

  // Interactive atmosphere controls wired directly to the Solar Horizon Dial
  const [cloudDrift, setCloudDrift] = useState(true);
  const [nightStars, setNightStars] = useState(false);
  const [violetGarden, setVioletGarden] = useState(false);
  const [starryNight, setStarryNight] = useState(false);

  const handleToggleStarryNight = () => {
    setStarryNight((prev) => {
      const next = !prev;
      if (next) {
        const cur = getSkyTime();
        // Smoothly glide into deep night when enabling Starry Night during daytime
        if (cur >= 6.0 && cur <= 19.6) {
          glideSkyTime(23.2, { duration: 760 });
        }
      }
      return next;
    });
  };

  // Scroll-reveal engine — one class toggle per element, CSS carries motion.
  useReveal(path);

  const isCaseRoute = path.startsWith("/case/");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("t");
    if (t) {
      const [h, m] = t.split(":").map(Number);
      if (Number.isFinite(h)) setSkyTime(h + (m || 0) / 60, "manual");
    }
  }, []);

  return (
    <>
      {/* ── TypeGarden intro: typed Rudraksh bloom docking into the nav logo ── */}
      <TypeGardenLoader
        key={bloomKey}
        ignoreSession={bloomKey > 0}
        onDockingStart={() => {
          document.documentElement.dataset.intro = "lift";
        }}
        onComplete={() => {
          document.documentElement.dataset.intro = "done";
        }}
      />

      {/* ── Persistent Raymarched / Volumetric Sky Engine ──────────────── */}
      <div className="sky-fixed">
        <CodedSky variant={variant} still={!cloudDrift} />
      </div>

      {/* ── Celestial Night Pack (Shooting Stars, Aurora, Lanterns & Blue Butterflies) ── */}
      <CelestialNight forceAurora={nightStars} forceNight={nightStars || starryNight} />

      {/* ── Optional Van Gogh "Starry Night" Theme Overlay ───────────── */}
      <StarryNightOverlay active={starryNight} />

      {/* ── Centered Floating Frosted Top Nav Capsule ─────────────────── */}
      {!isCaseRoute && (
        <Header
          onReplayBloom={() => setBloomKey((k) => k + 1)}
          clock={
            <ThermalSkyClock
              size={clockSize}
              onSizeChange={setClockSize}
              expandable={true}
              showTrigger={true}
              cloudDrift={cloudDrift}
              onToggleCloudDrift={() => setCloudDrift((v) => !v)}
              nightStars={nightStars}
              onToggleNightStars={() => setNightStars((v) => !v)}
              violetGarden={violetGarden}
              onToggleVioletGarden={() => setVioletGarden((v) => !v)}
              starryNight={starryNight}
              onToggleStarryNight={handleToggleStarryNight}
            />
          }
        />
      )}

      {/* ── Main Multi-Page Route Viewport ──────────────────────────── */}
      <main className="page relative z-10 min-h-screen">
        {path === "/" && (
          <>
            <Hero violetGarden={violetGarden} nightAmbient={nightStars || starryNight} />
            <StackingProjects />
            <SiteFooter />
          </>
        )}

        <Suspense fallback={null}>
          {path === "/404" && (
            <>
              <NotFoundPage />
              <SiteFooter />
            </>
          )}

          {path.startsWith("/case/") && (
            <>
              {CASE_STUDIES_LIVE ? (
                <CaseStudyPage />
              ) : (
                <section className="case-hold-section">
                  <div className="shell case-hold-inner">
                    <p className="case-hold-kicker">Case Study · Coming Soon</p>
                    <h1 className="case-hold-title">
                      This write-up is currently <em>in progress.</em>
                    </h1>
                    <p className="case-hold-body">
                      Full case study pages are being prepared separately and will go live shortly.
                    </p>
                    <Link href="/#work" className="hero-btn-primary">
                      <span aria-hidden="true">←</span> Back to selected work
                    </Link>
                  </div>
                </section>
              )}
              <SiteFooter />
            </>
          )}
        </Suspense>
      </main>
    </>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <PortfolioContent />
    </RouterProvider>
  );
}
