"use client";

import { Zap, FileDown, Sparkles } from "lucide-react";
import SyncStatus from "./SyncStatus";
import { useUi } from "@/context/UiContext";
import { useTelemetry } from "@/context/TelemetryContext";

const links = [
  { label: "Projects", href: "#featured-projects" },
  { label: "Live Pipelines", href: "#live" },
  { label: "Automated CV", href: "#timeline" },
  { label: "Telemetry", href: "#telemetry" },
  { label: "Notebooks", href: "#notebooks" },
];

export default function Navbar() {
  const { openTour, openAssistant } = useUi();
  const { track } = useTelemetry();
  return (
    <header className="sticky top-0 z-50 h-16 border-b border-[#1E2430] bg-[#06080B]/85 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between gap-4 px-6">
        <div className="flex min-w-0 shrink-0 flex-col whitespace-nowrap leading-tight">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-cerulean" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-cerulean" />
            </span>
            <span className="text-[13px] font-semibold tracking-[0.18em]">HRITVIK SEMWAL</span>
          </div>
          <SyncStatus />
        </div>

        <nav className="hidden items-center gap-4 whitespace-nowrap xl:flex" aria-label="Sections">
          {links.map((l, i) => (
            <span key={l.href} className="flex items-center gap-4">
              {i > 0 && <span className="text-white/20" aria-hidden>·</span>}
              <a href={l.href} className="text-[13px] text-white/60 transition-colors hover:text-white">
                {l.label}
              </a>
            </span>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
          <button type="button" onClick={() => openTour("navbar")} className="btn-ghost hidden md:inline-flex">
            <Zap size={14} className="text-cerulean" /> Quick Tour
          </button>
          <a href="/resume.pdf" className="btn-ghost hidden md:inline-flex" download onClick={() => track("cv_download", { source: "navbar" })}>
            <FileDown size={14} /> Download CV (PDF)
          </a>
          <button type="button" onClick={() => openAssistant("navbar")} className="btn-solid">
            <Sparkles size={14} /> Ask AI Assistant
          </button>
        </div>
      </div>
    </header>
  );
}
