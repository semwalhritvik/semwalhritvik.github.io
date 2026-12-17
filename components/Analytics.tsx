"use client";

import { useEffect } from "react";
import { initAnalytics } from "@/lib/analytics";

/** Initialises PostHog once on the client. Renders nothing; a no-op without a key. */
export default function Analytics() {
  useEffect(() => initAnalytics(), []);
  return null;
}
