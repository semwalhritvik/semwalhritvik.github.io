"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import SectionHeader from "./SectionHeader";
import { useTelemetry } from "@/context/TelemetryContext";
import { experiences } from "@/data/experience";
import { education } from "@/data/education";

const [dsRole, adsRole] = experiences[0].roles; // Data Scientist (newest), Associate Data Scientist
const ms = education[0];

type Milestone = {
  period: string; role: string; badge: string; bullets: string[]; tools: string[];
  link: { href: string; label: string };
};

// Chronological. Bullets and badges come from data/experience.ts and data/education.ts.
const MILESTONES: Milestone[] = [
  {
    period: "Jan 2022 – Sep 2023", role: `${adsRole.title} · Bajaj Finserv`, badge: adsRole.badge!,
    bullets: adsRole.role, tools: adsRole.tags,
    link: { href: "#project-uplift", label: "Uplift Modeling for Targeted Campaigns" },
  },
  {
    period: "Sep 2023 – Dec 2024", role: `${dsRole.title} · Bajaj Finserv`, badge: dsRole.badge!,
    bullets: dsRole.role, tools: dsRole.tags,
    link: { href: "#project-observability", label: "ML Observability Platform" },
  },
  {
    period: "Jan 2025 – Dec 2026", role: `MS in Data Science · ${ms.institution} (${ms.location})`, badge: ms.badge!,
    bullets: [
      ...ms.highlights.map((h) => h.replace("Relevant Coursework", "Coursework")),
      "Prior Education: B.Tech in Computer Science, Vellore Institute of Technology, Bhopal, India (May 2018 – May 2022).",
    ],
    tools: ms.tags,
    link: { href: "#live", label: "LLM, dbt & streaming prototypes" },
  },
];

export default function TimelineSection() {
  const { track } = useTelemetry();
  const [active, setActive] = useState<number | null>(1);
  const open = active === null ? null : MILESTONES[active];

  return (
    <section id="timeline" data-tour="timeline" className="border-t border-line">
      <div className="mx-auto max-w-[1600px] px-6 py-20 lg:px-12 xl:px-16">
        <SectionHeader index="03" title="AUTOMATED TIMELINE & IMPACT TRACE" sub="Click a milestone to see the proof.">
          <a
            href="/resume/?print=1"
            target="_blank"
            rel="noopener"
            onClick={() => track("cv_download", { source: "timeline" })}
            className="rounded-md border border-line px-3.5 py-2 font-mono text-[11.5px] text-ink/90 transition-colors hover:border-cerulean/50 hover:text-white"
          >
            [ Download 1 Page Resume (PDF) ]
          </a>
        </SectionHeader>

        <ol className="grid gap-8 lg:grid-cols-3 lg:gap-0">
          {MILESTONES.map((m, i) => {
            const on = active === i;
            const reached = active !== null && i <= active;
            return (
              <li key={m.period} className="relative lg:pr-6">
                {/* track */}
                <div
                  aria-hidden
                  className={`absolute left-0 right-0 top-[7px] hidden h-px lg:block ${i === MILESTONES.length - 1 ? "right-6" : ""} ${
                    reached && i < (active ?? -1) ? "bg-cerulean/50" : "bg-line"
                  }`}
                />
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls="proof-drawer"
                  onClick={() => setActive(on ? null : i)}
                  className="group relative block w-full text-left"
                >
                  <span
                    className={`relative z-10 block h-[15px] w-[15px] rounded-full border transition-all ${
                      on
                        ? "border-cerulean bg-cerulean shadow-[0_0_0_4px_rgba(56,189,248,0.15),0_0_18px_rgba(56,189,248,0.7)]"
                        : reached
                          ? "border-cerulean bg-[#06080B] shadow-[0_0_10px_rgba(56,189,248,0.45)]"
                          : "border-[#3A4458] bg-[#06080B] group-hover:border-cerulean/70"
                    }`}
                  />
                  <span className="mt-4 block font-mono text-[12px] tracking-[0.1em] text-white/50">
                    {m.period} <span className="text-white/25">//</span>{" "}
                    <span className={on ? "text-ink" : "text-white/75"}>{m.role}</span>
                  </span>
                  <span
                    className={`mt-2 inline-block rounded border px-2 py-1 font-mono text-[11px] ${
                      on ? "border-cerulean/50 bg-cerulean/10 text-cerulean" : "border-line text-white/55"
                    }`}
                  >
                    {m.badge}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div id="proof-drawer">
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                key={active}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="mt-8 rounded-xl border border-[#1E2430] bg-[#0D1015] p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="font-mono text-[10px] tracking-[0.18em] text-white/40">PROOF · {open.period.toUpperCase()}</div>
                      <ul className="mt-3 max-w-3xl list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-[#8E96A4]">
                        {open.bullets.map((b) => <li key={b}>{b}</li>)}
                      </ul>
                    </div>
                    <a
                      href={open.link.href}
                      className="font-mono text-[11.5px] text-cerulean transition-opacity hover:opacity-80"
                    >
                      ↑ {open.link.label}
                    </a>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 font-mono text-[10px] tracking-[0.18em] text-white/40">TOOLS</span>
                    {open.tools.map((t) => (
                      <span key={t} className="rounded border border-line px-2 py-0.5 font-mono text-[11px] text-white/65">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
