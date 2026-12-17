"use client";
import { useEffect, useState } from "react";
import syncMeta from "@/data/sync-meta.json";

function relativeTime(iso: string) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins}m ago`;
  const h = Math.round(mins / 60);
  return h < 48 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
}

export default function SyncStatus() {
  const [label, setLabel] = useState("moments ago");
  useEffect(() => {
    const tick = () => setLabel(relativeTime(syncMeta.lastSyncedAt));
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="mt-0.5 hidden whitespace-nowrap font-mono text-[10.5px] text-white/45 sm:block">
      <span className="text-cerulean">●</span> Live automated sync: Updated {label}
    </span>
  );
}
