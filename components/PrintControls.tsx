"use client";
import { useEffect } from "react";

export default function PrintControls() {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("print") === "1") {
      const id = setTimeout(() => window.print(), 400);
      return () => clearTimeout(id);
    }
  }, []);
  return (
    <div className="no-print mx-auto mb-4 flex max-w-[8.5in] items-center justify-between font-mono text-[12px] text-white/60">
      <a href="/" className="hover:text-white">← Back to site</a>
      <button
        type="button"
        onClick={() => window.print()}
        className="rounded-md bg-ink px-3.5 py-1.5 font-medium text-obsidian hover:opacity-90"
      >
        Print / Save as PDF
      </button>
    </div>
  );
}
