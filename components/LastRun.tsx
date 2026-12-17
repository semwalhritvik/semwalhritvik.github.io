"use client";
import { useEffect, useState } from "react";
import syncMeta from "@/data/sync-meta.json";

export default function LastRun() {
  const [label, setLabel] = useState("…");
  useEffect(() => {
    const d = new Date(syncMeta.lastSyncedAt);
    const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    setLabel(d.toDateString() === new Date().toDateString() ? `today ${time}` : `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })} ${time}`);
  }, []);
  return <>Last run {label}</>;
}
