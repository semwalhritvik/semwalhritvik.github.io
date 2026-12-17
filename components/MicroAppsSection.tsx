"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import SectionHeader from "./SectionHeader";
import { useTelemetry } from "@/context/TelemetryContext";
import { microApps as APPS, type MicroFilter } from "@/data/case-studies";
import { profile } from "@/data/profile";

const FILTERS: MicroFilter[] = ["All", "LLMs & Vision", "Data & dbt", "Streaming"];

const btn =
  "rounded-md border border-line px-3 py-1.5 font-mono text-[11.5px] text-ink/85 transition-colors hover:border-cerulean/50 hover:text-white";

export default function MicroAppsSection() {
  const { track } = useTelemetry();
  const [filter, setFilter] = useState<MicroFilter>("All");
  const shown = APPS.filter((a) => filter === "All" || a.tags.includes(filter));

  return (
    <section id="live" data-tour="micro" className="border-t border-line">
      <div className="mx-auto max-w-[1600px] px-6 py-20 lg:px-12 xl:px-16">
        <SectionHeader index="02" title="LIVE MICRO-APPS & WEEKLY PROTOTYPES" sub="Smaller builds across LLMs, dbt and streaming. Repos are being staged for release.">
          <div role="group" aria-label="Filter micro-apps" className="flex gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={f === filter}
                onClick={() => setFilter(f)}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                  f === filter ? "border-cerulean/60 bg-cerulean/10 text-cerulean" : "border-line text-white/50 hover:text-white/80"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </SectionHeader>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {shown.map((a) => (
              <motion.article
                key={a.title}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.25 }}
                className="flex flex-col rounded-xl border border-[#1E2430] bg-[#0D1015] p-6 transition-colors hover:border-cerulean/30"
              >
                <div className="font-mono text-[11px] tracking-[0.14em] text-cerulean">
                  PROTOTYPE {String(APPS.indexOf(a) + 1).padStart(2, "0")}
                </div>
                <h3 className="mt-2 text-xl font-semibold tracking-tight">{a.title}</h3>
                <p className="mt-1.5 font-mono text-[11.5px] text-white/45">{a.stack.join(" · ")}</p>
                <p className="mt-4 text-[14.5px] leading-relaxed text-ink/85">{a.blurb}</p>
                <div className="mt-auto flex items-center justify-between gap-3 pt-8">
                  <span className="rounded border border-line px-2 py-1 font-mono text-[10.5px] tracking-wide text-white/55">
                    Prototype // Repo Staging
                  </span>
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track("project_click", { project: a.title, linkType: "GitHub" })}
                    className={btn}
                  >
                    GitHub ↗
                  </a>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
