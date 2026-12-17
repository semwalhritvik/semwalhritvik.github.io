/**
 * PostHog analytics for a static site. Does nothing unless NEXT_PUBLIC_POSTHOG_KEY is set
 * at build time, and posthog-js is only downloaded when it is.
 */
type Props = Record<string, string | number | boolean>;
type PostHog = typeof import("posthog-js").default;

let client: Promise<PostHog | null> | null = null;

export function initAnalytics() {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key || typeof window === "undefined" || client) return;
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";
  client = import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(key, {
        api_host: host,
        capture_pageview: true, // pageview on load
        capture_pageleave: true,
        person_profiles: "identified_only", // anonymous visitors, no person profiles
        respect_dnt: true,
      });
      return posthog;
    })
    .catch(() => null);
}

function capture(event: string, props?: Props) {
  client?.then((ph) => ph?.capture(event, props));
}

export type ChannelName = "Bluesky" | "Wikipedia" | "Hacker News";
export type LinkType = "Live" | "GitHub" | "Notebook";

export const trackChannelSwitched = (channel: ChannelName) => capture("channel_switched", { channel });
export const trackProjectClicked = (project: string, linkType: LinkType) =>
  capture("project_clicked", { project, link_type: linkType });
export const trackCvDownloaded = (source: string) => capture("cv_downloaded", { source });
export const trackAiAssistantOpened = (source = "navbar") => capture("ai_assistant_opened", { source });
export const trackQuickTourStarted = (source = "unknown") => capture("quick_tour_started", { source });
