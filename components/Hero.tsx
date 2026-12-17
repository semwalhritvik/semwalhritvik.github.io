"use client";

import { motion } from "framer-motion";
import NlpSignalTuner from "./NlpSignalTuner";
import { useUi } from "@/context/UiContext";
import { impactMetrics, profile } from "@/data/profile";

const impact = impactMetrics.map((m, i) => ({ value: m.value, title: m.label, desc: m.detail, accent: i === 0 }));

export default function Hero() {
  const { openTour } = useUi();
  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100vh-64px)] w-full flex-col px-6 lg:px-12 xl:px-16"
    >
      <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[1.08fr_1fr] lg:gap-16">
        {/* left: editorial column */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <p className="mb-4 font-mono text-[11px] tracking-[0.16em] text-white/40">
            {profile.brand} <span className="text-white/20">//</span> {profile.subtitle}
          </p>
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/65">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cerulean" />
            {profile.pill}
          </p>

          <h1 className="mt-6 text-[clamp(2.4rem,4.4vw,4.25rem)] font-bold leading-[1.05] tracking-tight">
            Architecting resilient ML systems &amp;{" "}
            <em className="font-serif font-normal italic">measured</em> impact.
          </h1>

          <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-[#8E96A4]">{profile.tagline}</p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a href="#featured-projects" className="btn-solid px-5 py-2 text-sm">
              Explore Work
            </a>
            <button type="button" onClick={() => openTour("hero")} className="btn-ghost px-5 py-2 text-sm">
              Quick Tour ▸
            </button>
            <span className="ml-1 flex items-center gap-3 font-mono text-[11.5px] text-white/50">
              <a href={profile.github} target="_blank" rel="noopener noreferrer" className="hover:text-cerulean">GitHub ↗</a>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-cerulean">LinkedIn ↗</a>
              <a href={`mailto:${profile.email}`} className="hover:text-cerulean">Email</a>
            </span>
          </div>

          <dl data-tour="impact" className="mt-9 grid max-w-2xl grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-2">
            {impact.map((i) => (
              <div key={i.title}>
                <dt className={`font-mono text-[26px] font-medium leading-none ${i.accent ? "text-cerulean" : "text-ink"}`}>
                  {i.value}
                </dt>
                <dd className="mt-2 text-[13px] font-medium text-ink/90">{i.title}</dd>
                <dd className="mt-0.5 text-[12px] leading-snug text-[#8E96A4]">{i.desc}</dd>
              </div>
            ))}
          </dl>
        </motion.div>

        {/* right: live instrument (borderless, no divider) */}
        <motion.div
          data-tour="tuner"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
        >
          <NlpSignalTuner />
        </motion.div>
      </div>

      <a
        href="#featured-projects"
        className="mx-auto mb-5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/40 transition-colors hover:text-cerulean"
      >
        <motion.span animate={{ y: [0, 4, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
          ↓
        </motion.span>
        Scroll to 01 / Featured Projects
      </a>
    </section>
  );
}
