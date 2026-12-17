"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useUi } from "@/context/UiContext";

const STEPS = [
  {
    sel: '[data-tour="impact"]',
    title: "Top-Fold Impact Metrics",
    body: "The 10-second business impact summary: $1.2M recovered conversions, $242K unlocked lending, 2h → 15m data latency and 100K+ monthly automated entries.",
  },
  {
    sel: '[data-tour="tuner"]',
    title: "Live 3-Channel NLP Signal Tuner",
    body: "Real-time SSE & WebSocket data engineering: Wikipedia over SSE, Bluesky over WebSocket, Hacker News over REST. Click the readout to switch channels.",
  },
  {
    sel: '[data-tour="projects"]',
    title: "Featured System Pipelines & Case Studies",
    body: "Three end-to-end case studies: ML observability, uplift modeling and streaming forecasting. Each runs Question → Data → Pipeline → Outcome; hover the pipeline nodes for detail.",
  },
  {
    sel: '[data-tour="micro"]',
    title: "Live Micro-Apps & Prototypes",
    body: "Four prototypes across LLMs & vision, dbt and streaming. Filter by area; repos are being staged for release.",
  },
  {
    sel: '[data-tour="timeline"]',
    title: "Automated Career Timeline & 1-Click PDF Resume",
    body: "Click any milestone for the proof points and tools. The resume button exports a one-page PDF.",
  },
];

type Rect = { top: number; left: number; width: number; height: number };
const PAD = 10;

export default function RecruiterTour() {
  const { tourOpen, closeTour } = useUi();
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const last = step === STEPS.length - 1;
  const next = useCallback(() => (last ? closeTour() : setStep((s) => s + 1)), [last, closeTour]);
  const prev = useCallback(() => setStep((s) => Math.max(0, s - 1)), []);

  // restart from step 1 every time the tour opens
  useEffect(() => {
    if (tourOpen) setStep(0);
  }, [tourOpen]);

  // scroll the current target into view
  useEffect(() => {
    if (!tourOpen) return;
    const el = document.querySelector(STEPS[step].sel);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    const y = r.height > vh - 220 ? window.scrollY + r.top - 88 : window.scrollY + r.top - (vh - r.height) / 2;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: Math.max(0, y), behavior: reduce ? "auto" : "smooth" });
    nextRef.current?.focus({ preventScroll: true });
  }, [tourOpen, step]);

  // keep the spotlight glued to the target while the page scrolls or resizes
  useEffect(() => {
    if (!tourOpen) {
      setRect(null);
      return;
    }
    let raf = 0;
    const loop = () => {
      const el = document.querySelector(STEPS[step].sel);
      if (el) {
        const r = el.getBoundingClientRect();
        const n = {
          top: Math.round(r.top) - PAD,
          left: Math.round(r.left) - PAD,
          width: Math.round(r.width) + PAD * 2,
          height: Math.round(r.height) + PAD * 2,
        };
        setRect((p) =>
          p && p.top === n.top && p.left === n.left && p.width === n.width && p.height === n.height ? p : n,
        );
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [tourOpen, step]);

  useEffect(() => {
    if (!tourOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeTour();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tourOpen, next, prev, closeTour]);

  const s = STEPS[step];
  const onRight = rect ? rect.left + rect.width / 2 > window.innerWidth / 2 : false;

  return (
    <AnimatePresence>
      {tourOpen && (
        <>
          {rect && (
            <motion.div
              key="spot"
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none fixed z-[200] rounded-2xl border border-cerulean/70"
              style={{
                top: rect.top,
                left: rect.left,
                width: rect.width,
                height: rect.height,
                boxShadow: "0 0 0 9999px rgba(6,8,11,0.72), 0 0 28px rgba(56,189,248,0.35)",
              }}
            />
          )}
          <motion.div
            key="card"
            role="dialog"
            aria-label={`Quick tour, step ${step + 1} of ${STEPS.length}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
            className={`fixed bottom-4 left-4 right-4 z-[210] rounded-xl border border-cerulean/60 bg-[#06080B]/95 p-5 shadow-[0_0_40px_rgba(56,189,248,0.18)] backdrop-blur-md lg:bottom-6 lg:w-[380px] ${
              onRight ? "lg:left-6 lg:right-auto" : "lg:left-auto lg:right-6"
            }`}
          >
            <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.14em]">
              <span className="text-cerulean">
                {step + 1}/{STEPS.length}
              </span>
              <button type="button" onClick={closeTour} className="text-white/40 hover:text-white" aria-label="Close tour">
                ESC ✕
              </button>
            </div>
            <h3 className="mt-2 text-[17px] font-semibold leading-snug">{s.title}</h3>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#8E96A4]" aria-live="polite">
              {s.body}
            </p>
            <div className="mt-4 flex gap-1" aria-hidden>
              {STEPS.map((_, i) => (
                <span key={i} className={`h-0.5 flex-1 rounded ${i <= step ? "bg-cerulean" : "bg-line"}`} />
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={prev}
                disabled={step === 0}
                className="font-mono text-[12px] text-white/55 transition-colors hover:text-white disabled:opacity-30"
              >
                ← Back
              </button>
              <button ref={nextRef} type="button" onClick={next} className="btn-solid">
                {last ? "Finish" : "Next →"}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
