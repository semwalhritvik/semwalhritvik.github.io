"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { TELEMETRY_BASE, useTelemetry } from "@/context/TelemetryContext";
import { caseStudies, type CaseStudy } from "@/data/case-studies";

/* -------------------------------------------------------------------------- */
/*  Small pieces                                                               */
/* -------------------------------------------------------------------------- */

type Track = () => void;

function ActionLink({ href, children, onTrack }: { href: string; children: React.ReactNode; onTrack: Track }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      onClick={onTrack}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="rounded-md border border-line px-3 py-1.5 font-mono text-[11.5px] text-ink/85 transition-colors hover:border-cerulean/50 hover:text-white"
    >
      {children}
    </a>
  );
}

function Question({ text, emphasis, note }: { text: string; emphasis?: string; note?: string }) {
  const parts = emphasis ? text.split(emphasis) : [text];
  return (
    <div className="mt-5 rounded-lg border border-line bg-[#080B0F] p-4">
      <div className="font-mono text-[10px] tracking-[0.18em] text-white/40">THE QUESTION</div>
      <p className="mt-2 font-serif text-[19px] italic leading-snug text-ink">
        “
        {parts.map((p, i) => (
          <span key={i}>
            {i > 0 && <span className="font-sans font-semibold not-italic text-white">{emphasis}</span>}
            {p}
          </span>
        ))}
        ”
      </p>
      {note && <p className="mt-3 text-[12.5px] leading-relaxed text-[#8E96A4]">{note}</p>}
    </div>
  );
}

function Badge({ children }: { children: string }) {
  return <span className="font-mono text-[11.5px] font-medium leading-snug tracking-wide text-cerulean">[ {children} ]</span>;
}

/* -------------------------------------------------------------------------- */
/*  Telemetry strip                                                            */
/* -------------------------------------------------------------------------- */

function TelemetryStrip({ clicks, cv }: { clicks: number; cv: number }) {
  return (
    <div id="telemetry" className="w-full border-y border-line">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-3 gap-y-1 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.1em] text-white/55 lg:px-12 xl:px-16">
        <span className="flex items-center gap-2 text-ink">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cerulean" />
          TELEMETRY //
        </span>
        <span>{TELEMETRY_BASE.views.toLocaleString("en-US")} site views</span>
        <span className="text-white/20">•</span>
        <span>
          <span className="text-ink">{clicks}</span> project clicks today
        </span>
        <span className="text-white/20">•</span>
        <span>
          <span className="text-ink">{cv}</span> CV download{cv === 1 ? "" : "s"} today
        </span>
        <span className="text-white/20">•</span>
        <span>
          Pipeline: <span className="text-ink">Healthy ✔</span>
        </span>
        <span className="text-white/20">•</span>
        <span>API latency: {TELEMETRY_BASE.latencyMs}ms</span>
        <span className="text-white/20">•</span>
        <span>Live NLP signal tuner active</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Pipeline DAG (vertical, per case study)                                    */
/* -------------------------------------------------------------------------- */

function PipelineDag({ nodes }: { nodes: CaseStudy["pipeline"] }) {
  const [hover, setHover] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const shown = hover ?? pinned;

  return (
    <ol className="mt-3 flex flex-col" aria-label="Pipeline stages">
      {nodes.map((s, i) => (
        <li key={s.n} className="relative">
          <button
            type="button"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            onClick={() => setPinned((p) => (p === i ? null : i))}
            aria-expanded={shown === i}
            className={`flex w-full items-center gap-3 rounded-md border px-3 py-2 text-left transition-colors ${
              shown === i ? "border-cerulean/60 bg-cerulean/[0.06]" : "border-line bg-[#080B0F] hover:border-white/20"
            }`}
          >
            <span className={`font-mono text-[10.5px] ${shown === i ? "text-cerulean" : "text-white/40"}`}>{s.n}</span>
            <span className="text-[12.5px] font-medium leading-tight text-ink">{s.label}</span>
          </button>

          {i < nodes.length - 1 && (
            <span aria-hidden className="block py-0.5 pl-[18px] font-mono text-[10px] leading-none text-white/25">↓</span>
          )}

          {shown === i && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15 }}
              role="tooltip"
              className="absolute left-3 right-3 top-full z-20 -mt-1 rounded-md border border-line bg-[#06080B] p-3 shadow-xl shadow-black/60"
            >
              <div className="font-mono text-[10px] tracking-[0.14em] text-cerulean">
                {s.n} · {s.label.toUpperCase()}
              </div>
              <ul className="mt-1.5 space-y-0.5 font-mono text-[11px] text-white/65">
                {s.specs.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </motion.div>
          )}
        </li>
      ))}
    </ol>
  );
}

/* -------------------------------------------------------------------------- */
/*  Section                                                                    */
/* -------------------------------------------------------------------------- */

export default function FeaturedProjects() {
  const { clicks, cvDownloads, track } = useTelemetry();

  return (
    <section id="featured-projects">
      <TelemetryStrip clicks={clicks} cv={cvDownloads} />

      <div className="mx-auto max-w-[1600px] px-6 py-20 lg:px-12 xl:px-16">
        <header className="mb-10">
          <h2 className="font-mono text-sm tracking-[0.16em] text-ink">
            <span className="text-cerulean">01</span> / FEATURED PROJECTS
          </h2>
          <p className="mt-2 text-[15px] text-[#8E96A4]">Question → Data → Pipeline → Measured Outcome</p>
        </header>

        <div data-tour="projects" className="grid gap-6 lg:grid-cols-3">
          {caseStudies.map((c) => (
            <article
              key={c.id}
              id={c.anchor}
              className="flex h-full scroll-mt-20 flex-col rounded-xl border border-[#1E2430] bg-[#0D1015] p-6"
            >
              <Badge>{c.badge}</Badge>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight">{c.title}</h3>
              <p className="mt-2 font-mono text-[11.5px] leading-relaxed text-white/50">
                Role: {c.role} <span className="text-white/25">|</span> Stack: {c.stack.join(", ")}
              </p>

              <Question text={c.question} emphasis={c.emphasis} note={c.note} />

              <div className="mt-5 font-mono text-[10px] tracking-[0.18em] text-white/40">PIPELINE</div>
              <PipelineDag nodes={c.pipeline} />

              <div className="mt-auto flex flex-wrap gap-2 pt-8">
                {c.links.map((l) => (
                  <ActionLink key={l.key} href={l.href} onTrack={() => track("project_click", { project: c.title, linkType: l.type })}>
                    {l.label}
                  </ActionLink>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
