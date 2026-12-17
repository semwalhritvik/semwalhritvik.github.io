import LastRun from "./LastRun";
import { profile } from "@/data/profile";

const SOURCE = profile.siteSource;
const dot = <span className="text-white/20" aria-hidden>·</span>;

export default function Footer() {
  return (
    <footer id="automation" className="border-t border-line">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-4 px-6 py-10 font-mono text-[11px] text-white/45 lg:flex-row lg:items-start lg:justify-between lg:px-12 xl:px-16">
        <span className="shrink-0 uppercase tracking-[0.16em] text-ink">
          <span className="text-cerulean">04</span> / Automation &amp; Tracking
        </span>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 lg:justify-end">
          <span>Built with Next.js &amp; Tailwind</span>{dot}
          <span>Automatically deployed via GitHub Actions</span>{dot}
          <span><LastRun /></span>{dot}
          <span>Analytics tracked via self-hosted PostHog</span>{dot}
          <a href={SOURCE} target="_blank" rel="noopener noreferrer" className="text-cerulean hover:opacity-80">
            View Site Source ↗
          </a>
        </p>
      </div>
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-4 gap-y-1 border-t border-line/60 px-6 py-4 font-mono text-[11px] text-white/45 lg:px-12 xl:px-16">
        <span className="uppercase tracking-[0.16em] text-ink">{profile.brand}</span>
        <span className="text-white/20" aria-hidden>//</span>
        <a href={`mailto:${profile.email}`} className="hover:text-cerulean">{profile.email}</a>
        {dot}
        <a href={profile.github} target="_blank" rel="noopener noreferrer" className="hover:text-cerulean">GitHub ↗</a>
        {dot}
        <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-cerulean">LinkedIn ↗</a>
        {dot}
        <a href={profile.site} className="hover:text-cerulean">semwalhritvik.github.io</a>
      </div>
    </footer>
  );
}
