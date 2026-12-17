"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type TelemetryEvent = "project_click" | "cv_download";

/** Starting values shown in the telemetry bar before this visitor adds anything. */
export const TELEMETRY_BASE = { views: 1420, clicks: 12, cvDownloads: 0, latencyMs: 18 };

type Counts = { clicks: number; cv: number };
type Ctx = {
  clicks: number;
  cvDownloads: number;
  track: (event: TelemetryEvent, props?: Record<string, string>) => void;
};

const TelemetryContext = createContext<Ctx | null>(null);

const dayKey = () => `pf-telemetry-${new Date().toISOString().slice(0, 10)}`;

function distinctId() {
  try {
    let id = localStorage.getItem("pf-distinct-id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("pf-distinct-id", id);
    }
    return id;
  } catch {
    return "anonymous";
  }
}

/** Optional forwarding to PostHog (cloud or self-hosted) via its public capture endpoint. */
function forwardToPostHog(event: TelemetryEvent, props: Record<string, string>) {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;
  const host = (process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com").replace(/\/$/, "");
  fetch(`${host}/capture/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    keepalive: true,
    body: JSON.stringify({
      api_key: key,
      event,
      distinct_id: distinctId(),
      properties: { ...props, $current_url: window.location.href },
    }),
  }).catch(() => {});
}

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
    forwardToPostHog(event, props);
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
