import { useEffect, useRef } from "react";

interface FlagshipProject {
  id: string;
  index: string;
  title: string;
  year: string;
  discipline: string;
  summary: string;
  proof: string;
  caseHref: string;
  cover: string;
  coverAlt: string;
  coverAspect: string;
  coverVideo?: string;
}

const FLAGSHIP_PROJECTS: FlagshipProject[] = [
  {
    id: "sentinel",
    index: "01",
    title: "FlytBase Sentinel",
    year: "2026",
    discipline: "AI-native command · Emergency response",
    summary:
      "Autonomous wildfire command console staging dual-feed thermal evidence while keeping irreversible escalation in human hands.",
    proof: "7:12 exercise run against a 38-minute baseline · 0 silent executions on lapse",
    caseHref: "/case/sentinel",
    cover: "/case/sentinel/plan-gate.png",
    coverVideo: "/covers/sentinel-cover.webm",
    coverAlt: "FlytBase Sentinel wildfire command console — Encinal Canyon Plan P-1 authorization gate",
    coverAspect: "16 / 10",
  },
  {
    id: "lokai",
    index: "02",
    title: "LokAI",
    year: "2025–2026",
    discipline: "Legal AI systems · Consumer protection",
    summary:
      "Deterministic consumer legal companion that verifies facts first, cites exact statutes, and refuses when uncertain.",
    proof: "4 statutory guardrails gate-checked in code · 5 Indian languages including Urdu RTL",
    caseHref: "/case/lokai",
    cover: "/case/lokai/cover-editorial.png",
    coverAlt: "LokAI — Gazette voice front door, property tax notice analysis, and Urdu RTL triage",
    coverAspect: "16 / 10",
  },
  {
    id: "feul",
    index: "03",
    title: "Feul",
    year: "2026",
    discipline: "Vernacular voice AI · Ethical contributor platform",
    summary:
      "Voice-data marketplace showing exact coverage pay formulas before recording, with native consent and unlocked earnings.",
    proof: "₹100 withdrawable in session one · Security Reserve deleted after research",
    caseHref: "/case/feul",
    cover: "/case/feul/cover-editorial.png",
    coverAlt: "Feul — contributor home, live Hindi recording booth, and transparent coverage pay sheet",
    coverAspect: "16 / 10",
  },
];

function CoverVideo({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.muted = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!el) return;
        if (entry.isIntersecting) void el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    let last = -1;
    let stuck = 0;
    const id = window.setInterval(() => {
      if (el.paused || el.readyState < 3 || !el.duration) {
        last = -1;
        stuck = 0;
        return;
      }
      if (el.currentTime >= el.duration - 0.05) {
        el.currentTime = 0;
        last = -1;
        stuck = 0;
        return;
      }
      if (el.currentTime === last) {
        stuck += 1;
        if (stuck >= 2) {
          el.load();
          void el.play().catch(() => {});
          stuck = 0;
          last = -1;
        }
      } else stuck = 0;
      last = el.currentTime;
    }, 1000);
    return () => {
      io.disconnect();
      window.clearInterval(id);
    };
  }, []);
  return (
    <video
      ref={ref}
      className="work-cover-video"
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      tabIndex={-1}
      aria-hidden="true"
    >
      <source src={src} type="video/webm" />
    </video>
  );
}

/** Borderless architectural media frame — zero fake browser chrome, explicit aspectRatio for zero-CLS. */
function ShowcaseMedia({ proj }: { proj: FlagshipProject }) {
  return (
    <figure className="work-viewport">
      <div className="work-viewport-screen" style={{ aspectRatio: proj.coverAspect }}>
        <img
          src={proj.cover}
          alt={proj.coverAlt}
          loading={proj.index === "01" ? "eager" : "lazy"}
        />
        {proj.coverVideo && <CoverVideo src={proj.coverVideo} />}
      </div>
    </figure>
  );
}

export function StackingProjects() {
  return (
    <section id="work" className="stacking-projects-section relative w-full">
      <div id="projects" className="absolute -top-24" />

      <div className="shell">
        <header className="work-editorial-head" data-reveal>
          <p className="work-editorial-kicker">Selected Work · 01 — 03</p>
          <h2 className="work-editorial-title">
            Three products shaped around <em>human judgment.</em>
          </h2>
        </header>

        {/* Three Flagship Case Study Cards — concise, visual-first, zero fake browser chrome */}
        <div className="work-stack-list">
          {FLAGSHIP_PROJECTS.map((proj, idx) => (
            <article
              key={proj.id}
              id={`project-card-${proj.id}`}
              className="work-stack"
              data-reveal
              style={{
                top: `calc(5.25rem + ${idx * 20}px)`,
                zIndex: 10 + idx,
              }}
            >
              <div className="work-stack-grid">
                <div className="work-stack-body">
                  <div className="work-stack-meta">
                    <span className="work-stack-index">{proj.index}</span>
                    <span className="work-stack-meta-sep" aria-hidden="true">·</span>
                    <span className="work-stack-year">{proj.year}</span>
                    <span className="work-stack-meta-sep" aria-hidden="true">—</span>
                    <span className="work-stack-discipline">{proj.discipline}</span>
                  </div>

                  <h3 className="work-stack-name">{proj.title}</h3>
                  <p className="work-stack-summary">{proj.summary}</p>
                  <p className="work-proof">{proj.proof}</p>

                  <div className="work-stack-cta">
                    <div
                      className="work-coming-soon"
                      aria-label={`${proj.title} full case study coming soon`}
                    >
                      <span className="work-coming-dot" aria-hidden="true" />
                      <span>Case study</span>
                      <span className="work-coming-sep" aria-hidden="true">·</span>
                      <span className="work-coming-status">Coming soon</span>
                    </div>
                  </div>
                </div>

                <div className="work-media-col">
                  <ShowcaseMedia proj={proj} />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="works-mist" aria-hidden="true" />
    </section>
  );
}
