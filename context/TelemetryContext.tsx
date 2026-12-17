"use client";

import { trackCvDownloaded, trackProjectClicked, type LinkType } from "@/lib/analytics";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type TelemetryEvent = "project_click" | "cv_download";

/** Starting values shown in the telemetry bar before this visitor adds anything. */
export const TELEMETRY_BASE = { views: 1420, clicks: 12, cvDownloads: 0, latencyMs: 18 };

type Counts = { clicks: number; cv: number };
type Ctx = {
  clicks: number;
  cvDownloads: number;
  /** project_click: `project` + `linkType`; cv_download: `source`. */
  track: (event: TelemetryEvent, props?: { project?: string; linkType?: LinkType; source?: string }) => void;
};

const TelemetryContext = createContext<Ctx | null>(null);

const dayKey = () => `pf-telemetry-${new Date().toISOString().slice(0, 10)}`;

export function TelemetryProvider({ children }: { children: React.ReactNode }) {
  const [counts, setCounts] = useState<Counts>({ clicks: 0, cv: 0 });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(dayKey());
      if (raw) setCounts(JSON.parse(raw));
    } catch {
      /* storage unavailable */
    }
  }, []);

  const track = useCallback<Ctx["track"]>((event, props = {}) => {
    setCounts((c) => {
      const next = event === "cv_download" ? { ...c, cv: c.cv + 1 } : { ...c, clicks: c.clicks + 1 };
      try {
        localStorage.setItem(dayKey(), JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
    if (event === "cv_download") trackCvDownloaded(props.source ?? "unknown");
    else trackProjectClicked(props.project ?? "unknown", props.linkType ?? "GitHub");
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      clicks: TELEMETRY_BASE.clicks + counts.clicks,
      cvDownloads: TELEMETRY_BASE.cvDownloads + counts.cv,
      track,
    }),
    [counts, track],
  );

  return <TelemetryContext.Provider value={value}>{children}</TelemetryContext.Provider>;
}

export function useTelemetry() {
  const ctx = useContext(TelemetryContext);
  if (!ctx) throw new Error("useTelemetry must be used inside <TelemetryProvider>");
  return ctx;
}
