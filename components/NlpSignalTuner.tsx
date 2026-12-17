"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackChannelSwitched, type ChannelName } from "@/lib/analytics";

/* -------------------------------------------------------------------------- */
/*  Types                                                                      */
/* -------------------------------------------------------------------------- */

type Mode = "connecting" | "live" | "simulated";
type Metric = { k: string; v: string };
type Snap = { mode: Mode; count: number; unit: string; metrics: Metric[]; insight: string };

/** One real event from the active stream. */
export type SeismoEvent = {
  id: number;
  ts: number;
  channel: number;
  /** 0..1 spike height */
  magnitude: number;
  isHighlight: boolean;
  label: string;
  sublabel: string;
  url?: string;
  /** Wikipedia bot edit: drawn as a short, muted tick */
  bot?: boolean;
  /** produced by the offline fallback, not a real stream */
  sim?: boolean;
};
type Draft = Omit<SeismoEvent, "id" | "ts" | "channel">;
type Emit = (e: Draft) => void;

interface Feed {
  stop(): void;
  snapshot(): Snap;
}

const BLUESKY_URL =
  "wss://jetstream2.us-east.bsky.network/subscribe?wantedCollections=app.bsky.feed.post";
const WIKI_URL = "https://stream.wikimedia.org/v2/stream/recentchange";
const HN_TOP = "https://hacker-news.firebaseio.com/v0/topstories.json";
const HN_ITEM = "https://hacker-news.firebaseio.com/v0/item/";

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : "–");
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** Only ever link to https URLs coming from a stream. */
const safeUrl = (u?: string) => (u && /^https:\/\//i.test(u) ? u : undefined);

/** Rolling events/sec over the last 5 seconds, using 1s buckets. */
class Rate {
  private b = new Array(6).fill(0);
  private s = new Array(6).fill(0);
  private start = Date.now();
  hit() {
    const sec = Math.floor(Date.now() / 1000);
    const i = sec % 6;
    if (this.s[i] !== sec) {
      this.s[i] = sec;
      this.b[i] = 0;
    }
    this.b[i]++;
  }
  get() {
    const now = Math.floor(Date.now() / 1000);
    let n = 0;
    for (let i = 0; i < 6; i++) if (now - this.s[i] <= 5 && this.s[i] <= now) n += this.b[i];
    const span = Math.min(5, Math.max(1, (Date.now() - this.start) / 1000));
    return n / span;
  }
}

/** Open the real transport; if it fails or stays silent for 6s, run the simulator. */
function withFallback(
  open: (alive: () => void, fail: () => void) => () => void,
  simulate: () => () => void,
  setMode: (m: Mode) => void,
) {
  let stopReal = () => {};
  let stopSim: (() => void) | null = null;
  let done = false;
  let gotData = false;
  const toSim = () => {
    if (done || stopSim) return;
    stopReal();
    setMode("simulated");
    stopSim = simulate();
  };
  const timer = setTimeout(() => {
    if (!gotData) toSim();
  }, 6000);
  try {
    stopReal = open(
      () => {
        if (!gotData) {
          gotData = true;
          setMode("live");
        }
      },
      toSim,
    );
  } catch {
    toSim();
  }
  return () => {
    done = true;
    clearTimeout(timer);
    stopReal();
    stopSim?.();
  };
}

/* ------------------------------- Bluesky --------------------------------- */

const TIRED = /\b(tired|sleepy|sleep|exhausted|insomnia)\b/i;
const EXCITED = /\b(excited|excite|stoked|hyped|can'?t wait)\b/i;
const SIM_POSTS = [
  "so tired, need sleep",
  "excited for the weekend!",
  "anyone know a good ramen place?",
  "new build is finally green",
  "coffee first, opinions later",
  "can't wait for the new season",
  "why is it always monday?",
  "exhausted but shipping anyway",
  "just posted a new photo set",
  "stoked about this release!",
];
const SIM_LANGS = ["en", "en", "en", "en", "ja", "pt", "es", "de", "fr", "ko"];
const BUCKET_MS = 300;

type Hit = { text: string; lang?: string; url?: string; kind: "question" | "mood" };

function createBluesky(emit: Emit): Feed {
  let mode: Mode = "connecting";
  let count = 0,
    questions = 0,
    tired = 0,
    excited = 0;
  const langs = new Map<string, number>();
  const rate = new Rate();
  let bucket = { n: 0, hit: null as Hit | null, langs: new Map<string, number>() };

  const record = (text: string, l?: string[], url?: string) => {
    count++;
    rate.hit();
    bucket.n++;
    const t = text.trim();
    const q = t.endsWith("?");
    const mood = TIRED.test(t) || EXCITED.test(t);
    if (q) questions++;
    if (TIRED.test(t)) tired++;
    if (EXCITED.test(t)) excited++;
    if ((q || mood) && !bucket.hit) bucket.hit = { text: t, lang: l?.[0], url, kind: q ? "question" : "mood" };
    for (const x of l ?? []) {
      langs.set(x, (langs.get(x) ?? 0) + 1);
      bucket.langs.set(x, (bucket.langs.get(x) ?? 0) + 1);
    }
  };

  // Bucket posts per 300 ms: spike height = burst size.
  const flush = setInterval(() => {
    const b = bucket;
    bucket = { n: 0, hit: null, langs: new Map() };
    if (!b.n) return;
    let top = "–";
    let topN = 0;
    for (const [k, v] of b.langs) if (v > topN) [top, topN] = [k, v];
    const burst = `${Math.round(b.n / (BUCKET_MS / 1000))} posts/s burst`;
    emit({
      magnitude: clamp(Math.log10(1 + b.n) / 2.2, 0.05, 1),
      isHighlight: !!b.hit,
      label: b.hit ? clip(b.hit.text.replace(/\s+/g, " "), 90) : `${b.n} posts in ${BUCKET_MS} ms`,
      sublabel: `${b.hit?.lang ?? top} · ${burst}${b.hit ? ` · ${b.hit.kind}` : ""}`,
      url: safeUrl(b.hit?.url),
      sim: mode === "simulated",
    });
  }, BUCKET_MS);

  const stopFeed = withFallback(
    (alive, fail) => {
      const ws = new WebSocket(BLUESKY_URL);
      ws.onmessage = (e) => {
        alive();
        try {
          const m = JSON.parse(e.data);
          const c = m.commit;
          if (m.kind === "commit" && c?.operation === "create" && c.collection === "app.bsky.feed.post") {
            const url = m.did && c.rkey ? `https://bsky.app/profile/${m.did}/post/${c.rkey}` : undefined;
            record(c.record?.text ?? "", c.record?.langs, url);
          }
        } catch {
          /* ignore malformed frames */
        }
      };
      ws.onerror = fail;
      ws.onclose = fail;
      return () => {
        ws.onmessage = ws.onerror = ws.onclose = null;
        ws.close();
      };
    },
    () => {
      const id = setInterval(() => {
        const n = 4 + Math.floor(Math.random() * 5);
        for (let i = 0; i < n; i++) record(pick(SIM_POSTS), [pick(SIM_LANGS)]);
      }, 100);
      return () => clearInterval(id);
    },
    (m) => (mode = m),
  );

  return {
    stop() {
      clearInterval(flush);
      stopFeed();
    },
    snapshot() {
      const r = rate.get();
      const moodN = tired + excited;
      let top: [string, number] | undefined;
      for (const e of langs) if (!top || e[1] > top[1]) top = e;
      return {
        mode,
        count,
        unit: "POSTS SINCE LOAD",
        metrics: [
          { k: "POSTS / SEC", v: r < 10 ? r.toFixed(1) : String(Math.round(r)) },
          { k: "LANGUAGES", v: String(langs.size) },
          { k: "QUESTIONS", v: pct(questions, count) },
          { k: "TIRED : EXCITED", v: `${tired} : ${excited}` },
        ],
        insight: moodN
          ? `Mood skew ${Math.round((excited / moodN) * 100)}% excited · ${Math.round((tired / moodN) * 100)}% tired` +
            (top ? ` · top lang ${top[0]}` : "")
          : "Listening for mood signals…",
      };
    },
  };
}

/* ------------------------------- Wikipedia ------------------------------- */

const SIM_WIKIS = ["en", "en", "en", "de", "fr", "es", "ja", "ru", "it", "zh", "pt", "ar"];
const SIM_TITLES = [
  "Mount Rainier", "Ada Lovelace", "Gradient descent", "Apache Kafka", "Baroque music",
  "Tide pool", "Fourier transform", "Hanseatic League", "Ramen", "Normal distribution",
];

type WikiEvent = {
  type?: string;
  bot?: boolean;
  title?: string;
  namespace?: number;
  server_name?: string;
  length?: { old?: number; new?: number };
  notify_url?: string;
  meta?: { uri?: string };
};

function createWikipedia(emit: Emit): Feed {
  let mode: Mode = "connecting";
  let count = 0,
    bots = 0,
    newPages = 0;
  let latest: { title: string; lang: string } | null = null;
  const langs = new Set<string>();
  const rate = new Rate();

  const handle = (ev: WikiEvent) => {
    if (ev.type !== "edit" && ev.type !== "new") return;
    count++;
    rate.hit();
    if (ev.bot) bots++;
    if (ev.type === "new") newPages++;
    const m = /^([a-z-]+)\.wikipedia\.org$/.exec(ev.server_name ?? "");
    if (m) langs.add(m[1]);
    if (!ev.bot && ev.namespace === 0 && ev.title) latest = { title: ev.title, lang: m?.[1] ?? "wiki" };

    // Spike height = log-scaled |new - old| byte diff; bots are shorter and muted.
    const diff = (ev.length?.new ?? 0) - (ev.length?.old ?? 0);
    const bytes = Math.abs(diff);
    const site = m ? `${m[1]}.wikipedia` : ev.server_name ?? "wiki";
    emit({
      magnitude: clamp(Math.log10(1 + bytes) / 4, 0.05, 1) * (ev.bot ? 0.55 : 1),
      isHighlight: !ev.bot && bytes >= 1000,
      label: clip(ev.title ?? "(untitled)", 90),
      sublabel: `${site} · ${diff < 0 ? "−" : "+"}${bytes.toLocaleString("en-US")} bytes · ${ev.bot ? "Bot" : "Human"}`,
      url: safeUrl(ev.notify_url ?? ev.meta?.uri),
      bot: !!ev.bot,
      sim: mode === "simulated",
    });
  };

  const stop = withFallback(
    (alive, fail) => {
      const es = new EventSource(WIKI_URL);
      es.onmessage = (e) => {
        alive();
        try {
          handle(JSON.parse(e.data));
        } catch {
          /* ignore */
        }
      };
      es.onerror = fail;
      return () => {
        es.onmessage = es.onerror = null;
        es.close();
      };
    },
    () => {
      const id = setInterval(() => {
        if (Math.random() < 0.85) {
          const old = 2000 + Math.floor(Math.random() * 40000);
          const delta = Math.round(10 ** (Math.random() * 3.6)) * (Math.random() < 0.4 ? -1 : 1);
          handle({
            type: Math.random() < 0.06 ? "new" : "edit",
            bot: Math.random() < 0.41,
            namespace: 0,
            title: pick(SIM_TITLES),
            server_name: `${pick(SIM_WIKIS)}.wikipedia.org`,
            length: { old, new: Math.max(0, old + delta) },
          });
        }
      }, 110);
      return () => clearInterval(id);
    },
    (m) => (mode = m),
  );

  return {
    stop,
    snapshot() {
      const r = rate.get();
      const l = latest as { title: string; lang: string } | null;
      return {
        mode,
        count,
        unit: "EDITS SINCE LOAD",
        metrics: [
          { k: "EDITS / SEC", v: r.toFixed(1) },
          { k: "BOT vs HUMAN", v: count ? `${pct(bots, count)} bot` : "–" },
          { k: "WIKI LANGUAGES", v: String(langs.size) },
          { k: "NEW PAGES", v: String(newPages) },
        ],
        insight: l ? `“${clip(l.title, 64)}” · ${l.lang}.wikipedia` : "Waiting for the next human edit…",
      };
    },
  };
}

/* ------------------------------- Hacker News ------------------------------ */

type Story = { id: number; title: string; desc: number; score: number; time: number };
const AI_RE = /\b(ai|llms?|agents?|agentic|gpt|claude|openai|anthropic|gemini|copilot|ml)\b/i;
const JOBS_RE = /\b(hiring|jobs?|careers?|layoffs?|recruit\w*|resume)\b/i;
const HN_POLL_MS = 20000;

function simStories(): Story[] {
  const titles = [
    "Show HN: An agent framework in 300 lines", "Postgres 18 released", "Who is hiring?",
    "LLM inference on a laptop GPU", "The long tail of SQLite bugs", "Rust in the Linux kernel, a year on",
    "Layoffs tracker for 2026", "How we cut our Snowflake bill", "AI agents need better evals",
    "A tiny database for time series",
  ];
  const now = Date.now() / 1000;
  return Array.from({ length: 30 }, (_, i) => ({
    id: 0,
    title: titles[i % titles.length],
    desc: Math.floor(20 + Math.random() * 300),
    score: Math.floor(50 + Math.random() * 400),
    time: now - (0.5 + Math.random() * 10) * 3600,
  }));
}

const hrs = (s: Story) => Math.max(0.5, (Date.now() / 1000 - s.time) / 3600);

function createHackerNews(emit: Emit): Feed {
  let mode: Mode = "connecting";
  let stories: Story[] = [];
  const prev = new Map<number, { desc: number; score: number }>();
  let first = true;
  let stopped = false;
  let simTimer: ReturnType<typeof setInterval> | null = null;

  const bump = (s: Story, mag: number, hi: boolean, detail: string, sim: boolean) =>
    emit({
      magnitude: clamp(mag, 0.08, 1),
      isHighlight: hi,
      label: clip(s.title, 90),
      sublabel: `${s.score} pts · ${s.desc} comments · ${detail}`,
      url: s.id ? `https://news.ycombinator.com/item?id=${s.id}` : undefined,
      sim,
    });

  const refresh = async () => {
    try {
      const ids: number[] = await (await fetch(HN_TOP)).json();
      const top = ids.slice(0, 30);
      const next: Story[] = [];
      const isFirst = first;
      await Promise.all(
        top.map(async (id) => {
          const i = await (await fetch(`${HN_ITEM}${id}.json`)).json();
          if (stopped || !i?.title) return;
          const s: Story = { id, title: i.title, desc: i.descendants ?? 0, score: i.score ?? 0, time: i.time };
          next.push(s);
          const p = prev.get(id);
          prev.set(id, { desc: s.desc, score: s.score });
          if (isFirst) {
            // first look: spike by comment velocity so the trace isn't empty
            const v = s.desc / hrs(s);
            if (v >= 1) bump(s, Math.log10(1 + v) / 2.6, v >= 60, `${Math.round(v)} comments/hr`, false);
          } else {
            const dD = p ? s.desc - p.desc : s.desc;
            const dS = p ? s.score - p.score : s.score;
            if (dD > 0 || dS > 0) {
              bump(s, Math.log10(1 + dD * 2 + Math.max(0, dS)) / 1.8, dD >= 5, `+${dD} new comments`, false);
            }
          }
        }),
      );
      if (stopped) return;
      first = false;
      stories = next.sort((a, b) => top.indexOf(a.id) - top.indexOf(b.id));
      mode = "live";
    } catch {
      if (stopped || simTimer || mode === "live") return;
      stories = simStories();
      mode = "simulated";
      simTimer = setInterval(() => {
        const s = pick(stories);
        const dD = 1 + Math.floor(Math.random() * 12);
        s.desc += dD;
        bump(s, Math.log10(1 + dD * 2) / 1.8, dD >= 5, `+${dD} new comments`, true);
      }, 1800);
    }
  };
  refresh();
  const id = setInterval(refresh, HN_POLL_MS);

  return {
    stop() {
      stopped = true;
      clearInterval(id);
      if (simTimer) clearInterval(simTimer);
    },
    snapshot() {
      const total = stories.reduce((a, s) => a + s.desc, 0);
      const velocity = stories.reduce((a, s) => a + s.desc / hrs(s), 0);
      const ai = stories.filter((s) => AI_RE.test(s.title)).length;
      const jobs = stories.filter((s) => JOBS_RE.test(s.title)).length;
      const hot = stories.reduce<Story | null>((b, s) => (!b || s.desc / hrs(s) > b.desc / hrs(b) ? s : b), null);
      return {
        mode,
        count: total,
        unit: "FRONT-PAGE COMMENTS",
        metrics: [
          { k: "COMMENTS / HR", v: Math.round(velocity).toLocaleString() },
          { k: "AI / AGENTS", v: String(ai) },
          { k: "HIRING / JOBS", v: String(jobs) },
          { k: "TENSION", v: jobs ? `${(ai / jobs).toFixed(1)} : 1` : ai ? `${ai} : 0` : "–" },
        ],
        insight: hot ? `Hottest thread: “${clip(hot.title, 60)}” · ${hot.desc} comments` : "Reading the front page…",
      };
    },
  };
}

const CHANNELS = [
  { id: "CH 01", name: "BLUESKY", create: createBluesky },
  { id: "CH 02", name: "WIKIPEDIA", create: createWikipedia },
  { id: "CH 03", name: "HACKER NEWS", create: createHackerNews },
] as const;

const CHANNEL_LABELS: ChannelName[] = ["Bluesky", "Wikipedia", "Hacker News"];

const EMPTY: Snap = { mode: "connecting", count: 0, unit: "CONNECTING", metrics: [], insight: "Tuning in…" };

/* -------------------------------------------------------------------------- */
/*  Seismograph                                                                */
/* -------------------------------------------------------------------------- */

const WIN = 45_000; // visible / buffered window
const MAX_EVENTS = 120;
const BASE = 0.66; // baseline height as a fraction of the canvas
const CEL = "56,189,248";

type Inspect = { ev: SeismoEvent; at: number };

export default function NlpSignalTuner() {
  const [ch, setCh] = useState(1); // Wikipedia is the default channel
  const [snap, setSnap] = useState<Snap>(EMPTY);
  const [paused, setPaused] = useState(false);
  const [inspect, setInspect] = useState<Inspect | null>(null);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const st = useRef({
    events: [] as SeismoEvent[],
    pending: [] as SeismoEvent[],
    id: 0,
    paused: false,
    p: 0, // eased pause factor 0..1
    viewT: Date.now(),
    snapId: null as number | null,
    pauseStart: 0,
    pinned: false,
    W: 0,
    H: 0,
    dpr: 1,
  });

  const add = useCallback((ev: SeismoEvent) => {
    const s = st.current;
    const a = s.events;
    a.push(ev);
    if (a.length > MAX_EVENTS) {
      // keep the newest 20 and the peaks: drop the least significant older event
      let idx = -1;
      let min = Infinity;
      for (let i = 0; i < a.length - 20; i++) {
        if (a[i].id === s.snapId) continue;
        const score = a[i].magnitude + (a[i].isHighlight ? 0.5 : 0);
        if (score < min) {
          min = score;
          idx = i;
        }
      }
      if (idx >= 0) a.splice(idx, 1);
    }
  }, []);

  const resume = useCallback(() => {
    const s = st.current;
    if (!s.paused && !s.pinned) return;
    s.paused = false;
    s.pinned = false;
    s.snapId = null;
    for (const ev of s.pending) add(ev);
    s.pending = [];
    setPaused(false);
    setInspect(null);
  }, [add]);

  // Feed lifecycle per channel
  useEffect(() => {
    const s = st.current;
    s.events = [];
    s.pending = [];
    s.snapId = null;
    s.paused = false;
    s.pinned = false;
    setPaused(false);
    setInspect(null);
    setSnap(EMPTY);
    let live = true;
    const emit: Emit = (d) => {
      if (!live) return;
      const ev: SeismoEvent = { ...d, id: ++s.id, ts: Date.now(), channel: ch };
      if (s.paused) {
        s.pending.push(ev);
        if (s.pending.length > 400) s.pending.shift();
      } else add(ev);
    };
    const feed = CHANNELS[ch].create(emit);
    const tick = () => setSnap(feed.snapshot());
    tick();
    const id = setInterval(tick, 500);
    return () => {
      live = false;
      clearInterval(id);
      feed.stop();
    };
  }, [ch, add]);

  // Tapping anywhere outside the instrument resumes the live trace
  useEffect(() => {
    const f = (e: PointerEvent) => {
      if ((st.current.paused || st.current.pinned) && !wrapRef.current?.contains(e.target as Node)) resume();
    };
    document.addEventListener("pointerdown", f);
    return () => document.removeEventListener("pointerdown", f);
  }, [resume]);

  // Render loop (canvas, writes nothing to React state)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const s = st.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mono =
      getComputedStyle(canvas).getPropertyValue("--font-jetbrains-mono").trim() || "ui-monospace, monospace";

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      s.dpr = dpr;
      s.W = canvas.clientWidth;
      s.H = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(s.W * dpr));
      canvas.height = Math.max(1, Math.round(s.H * dpr));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let amp = new Float32Array(0);
    let raf = 0;
    let lastPerf = performance.now();
    let lastDraw = 0;

    const frame = (perf: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.1, (perf - lastPerf) / 1000);
      lastPerf = perf;

      // virtual clock: freezes (eased) while inspecting, then catches up smoothly
      const real = Date.now();
      s.p += ((s.paused ? 1 : 0) - s.p) * Math.min(1, dt * 9);
      if (s.paused && s.p > 0.98) s.p = 1;
      const lag = real - s.viewT;
      if (lag > 4000 && !s.paused) s.viewT = real;
      else s.viewT += (dt * 1000 + Math.max(0, lag) * Math.min(1, dt * 2.5)) * (1 - s.p);

      if (!s.paused) {
        const cut = s.viewT - WIN - 1000;
        let k = 0;
        while (k < s.events.length && s.events[k].ts < cut) k++;
        if (k) s.events.splice(0, k);
      }

      if (reduce && perf - lastDraw < 100) return;
      lastDraw = perf;

      const { W, H, dpr, viewT } = s;
      if (!W || !H) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const base = H * BASE;
      const up = base - 16;
      const down = H - base - 20;
      const xOf = (ts: number) => W * (1 - (viewT - ts) / WIN);
      const pxPerMs = W / WIN;

      // faint guides
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(255,255,255,0.03)";
      for (const f of [0.5, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, base - up * f);
        ctx.lineTo(W, base - up * f);
        ctx.stroke();
      }
      // time ticks: fixed -30s / -15s / NOW, plus minor 5s ticks that scroll with the data
      ctx.font = `9px ${mono}`;
      ctx.fillStyle = "rgba(255,255,255,0.32)";
      ctx.textBaseline = "alphabetic";
      for (const [age, label] of [[30, "-30s"], [15, "-15s"], [0, "NOW"]] as const) {
        const x = W * (1 - (age * 1000) / WIN);
        ctx.strokeStyle = age === 0 ? `rgba(${CEL},0.28)` : "rgba(255,255,255,0.05)";
        ctx.beginPath();
        ctx.moveTo(Math.min(x, W - 0.5), 4);
        ctx.lineTo(Math.min(x, W - 0.5), H - 16);
        ctx.stroke();
        ctx.textAlign = age === 0 ? "right" : "center";
        ctx.fillStyle = age === 0 ? `rgba(${CEL},0.7)` : "rgba(255,255,255,0.32)";
        ctx.fillText(label, age === 0 ? W - 2 : x, H - 4);
      }
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      for (let t = Math.ceil((viewT - WIN) / 5000) * 5000; t <= viewT; t += 5000) {
        const x = xOf(t);
        ctx.beginPath();
        ctx.moveTo(x, H - 14);
        ctx.lineTo(x, H - 10);
        ctx.stroke();
      }

      // baseline
      ctx.strokeStyle = `rgba(${CEL},0.15)`;
      ctx.beginPath();
      ctx.moveTo(0, base);
      ctx.lineTo(W, base);
      ctx.stroke();

      // per-pixel amplitude of human / non-bot events (gaussian pulses, max-merged)
      if (amp.length < W + 16) amp = new Float32Array(W + 16);
      amp.fill(0);
      const SIG = 2.2;
      const humans: SeismoEvent[] = [];
      for (const ev of s.events) {
        const x = xOf(ev.ts);
        if (x < -10 || x > W + 10) continue;
        if (ev.bot) {
          // short, muted slate tick
          const age = clamp((viewT - ev.ts) / WIN, 0, 1);
          ctx.strokeStyle = age > 0.6 ? "#334155" : "#475569";
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(x, base);
          ctx.lineTo(x, base - ev.magnitude * up);
          ctx.stroke();
          continue;
        }
        humans.push(ev);
        const xi = Math.round(x);
        for (let d = -8; d <= 8; d++) {
          const i = xi + d;
          if (i < 0 || i >= W) continue;
          const v = ev.magnitude * Math.exp(-(d * d) / (2 * SIG * SIG));
          if (v > amp[i]) amp[i] = v;
        }
      }

      // trace with micro-jitter at rest (jitter lives in world space so it scrolls with the data)
      const world = viewT * pxPerMs;
      const jit = (i: number) =>
        0.8 * Math.sin((i + world) * 0.11 + viewT * 0.0011) + 0.5 * Math.sin((i + world) * 0.27 - viewT * 0.0017);
      const grad = ctx.createLinearGradient(0, 0, W, 0);
      grad.addColorStop(0, `rgba(${CEL},0)`);
      grad.addColorStop(0.14, `rgba(${CEL},0.9)`);
      grad.addColorStop(1, `rgba(${CEL},1)`);

      const trace = (sign: 1 | -1, scale: number) => {
        ctx.beginPath();
        for (let i = 0; i < W; i++) {
          const a = amp[i];
          const y = sign === 1 ? base - a * up + jit(i) * (1 - a) : base + a * down * scale + jit(i) * (1 - a) * 0.5;
          if (i) ctx.lineTo(i, y);
          else ctx.moveTo(i, y);
        }
      };
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.save();
      ctx.shadowColor = `rgba(${CEL},0.8)`;
      ctx.shadowBlur = 10;
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      trace(1, 1);
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 0.2; // faint mirrored lobe, like a seismograph trace
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1;
      trace(-1, 0.4);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // peak markers: brighter crest for highlighted events
      for (const ev of humans) {
        const x = xOf(ev.ts);
        const y = base - ev.magnitude * up;
        ctx.beginPath();
        if (ev.isHighlight) {
          ctx.save();
          ctx.shadowColor = "rgba(186,230,253,0.9)";
          ctx.shadowBlur = 8;
          ctx.fillStyle = "#BAE6FD";
          ctx.arc(x, y, 2.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = `rgba(${CEL},0.85)`;
          ctx.arc(x, y, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // inspection crosshair snapped to an event
      if (s.snapId !== null) {
        const ev = s.events.find((e) => e.id === s.snapId);
        if (ev) {
          const x = xOf(ev.ts);
          const y = base - ev.magnitude * up;
          ctx.strokeStyle = `rgba(${CEL},0.55)`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(Math.round(x) + 0.5, 0);
          ctx.lineTo(Math.round(x) + 0.5, H - 16);
          ctx.stroke();
          ctx.save();
          ctx.shadowColor = `rgba(${CEL},1)`;
          ctx.shadowBlur = 14;
          ctx.fillStyle = "#38BDF8";
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          ctx.strokeStyle = "#06080B";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  /* pointer: hover on PC, tap & drag on touch */
  const inspectAt = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const s = st.current;
    if (!s.paused) {
      s.paused = true;
      s.pauseStart = Date.now();
      setPaused(true);
    }
    const px = clientX - canvas.getBoundingClientRect().left;
    let best: SeismoEvent | null = null;
    let bestD = Infinity;
    for (const ev of s.events) {
      const x = s.W * (1 - (s.viewT - ev.ts) / WIN);
      if (x < 0 || x > s.W) continue;
      const d = Math.abs(x - px) - ev.magnitude * 8; // favour bigger spikes when close
      if (d < bestD) {
        bestD = d;
        best = ev;
      }
    }
    const nextId = best?.id ?? null;
    if (nextId !== s.snapId) {
      s.snapId = nextId;
      setInspect(best ? { ev: best, at: s.pauseStart } : null);
    }
  };

  const onPointerEnter = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") inspectAt(e.clientX);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" || e.buttons) inspectAt(e.clientX);
  };
  const onPointerDown = (e: React.PointerEvent) => inspectAt(e.clientX);
  const onPointerUp = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") st.current.pinned = true; // stay put after a tap, until tapping outside
  };
  const onPointerCancel = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" && !st.current.pinned) resume(); // a vertical page scroll took over
  };
  const onWrapLeave = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") resume();
  };

  const switchTo = (i: number) => {
    if (i === ch) return;
    setCh(i);
    trackChannelSwitched(CHANNEL_LABELS[i]);
  };
  const cycle = () => switchTo((ch + 1) % CHANNELS.length);
  const sim = snap.mode === "simulated";
  const status = paused
    ? { dot: "bg-cerulean", text: "⏸ INSPECTING", cls: "text-cerulean" }
    : snap.mode === "live"
      ? { dot: "animate-pulse bg-cerulean", text: "LIVE", cls: "text-white/60" }
      : sim
        ? { dot: "bg-white/40", text: "SIMULATED", cls: "text-white/60" }
        : { dot: "bg-white/30", text: "CONNECTING", cls: "text-white/45" };

  const age = inspect ? Math.max(0, Math.round((inspect.at - inspect.ev.ts) / 1000)) : 0;

  return (
    <div ref={wrapRef} className="w-full" onPointerLeave={onWrapLeave}>
      {/* channel tabs + status */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div role="tablist" aria-label="Data channel" className="flex flex-wrap gap-x-5 gap-y-1">
          {CHANNELS.map((c, i) => (
            <button
              key={c.id}
              role="tab"
              aria-selected={i === ch}
              onClick={() => switchTo(i)}
              className={`border-b pb-1 font-mono text-[10.5px] tracking-[0.14em] transition-colors ${
                i === ch ? "border-cerulean text-ink" : "border-transparent text-white/40 hover:text-white/70"
              }`}
            >
              {c.id} · {c.name}
            </button>
          ))}
        </div>
        <span className={`flex shrink-0 items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] ${status.cls}`}>
          {!paused && <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />}
          {status.text}
        </span>
      </div>

      {/* bracketed counter, above the wave so it never covers a spike */}
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] tracking-[0.16em] text-white/40">{snap.unit}</div>
          <button
            onClick={cycle}
            aria-label="Cycle to the next data channel"
            className="mt-1 font-mono text-[clamp(28px,3.4vw,44px)] font-medium leading-none text-ink transition-colors hover:text-cerulean"
          >
            [ {snap.count.toLocaleString("en-US")} ]
          </button>
        </div>
        <div className="pb-1 font-mono text-[10px] tracking-[0.3em] text-cerulean">INSIGHTS</div>
      </div>

      {/* seismograph */}
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Live event seismograph for ${CHANNELS[ch].name}`}
        onPointerEnter={onPointerEnter}
        onPointerMove={onPointerMove}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        className="block h-[clamp(170px,26vh,240px)] w-full cursor-crosshair select-none touch-pan-y"
      />

      {/* inspection readout (always reserves its height, so nothing jumps) */}
      <div className="mt-2 min-h-[72px] border-t border-line pt-2.5" aria-live="off">
        {inspect ? (
          <div>
            <div className="flex items-center justify-between gap-3 font-mono text-[10px] tracking-[0.14em]">
              <span className="text-cerulean">
                {inspect.ev.bot ? "BOT EDIT" : inspect.ev.isHighlight ? "HIGHLIGHT" : "EVENT"}
                {inspect.ev.sim && <span className="text-white/40"> · SIMULATED</span>}
              </span>
              <span className="text-white/45">{age}s ago</span>
            </div>
            <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-ink">{inspect.ev.label}</p>
            <div className="mt-1 flex items-center justify-between gap-3 font-mono text-[11px] text-white/55">
              <span className="truncate">{inspect.ev.sublabel}</span>
              {inspect.ev.url && (
                <a
                  href={inspect.ev.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-cerulean hover:opacity-80"
                >
                  Inspect ↗
                </a>
              )}
            </div>
          </div>
        ) : (
          <div>
            <div className="font-mono text-[10px] tracking-[0.14em] text-white/30">
              LIVE NLP INSIGHT · {paused ? "NO EVENT NEAR CURSOR" : "HOVER OR TAP THE TRACE TO INSPECT"}
            </div>
            <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-white/65">{snap.insight}</p>
          </div>
        )}
      </div>

      {/* metrics */}
      <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-4 sm:grid-cols-4">
        {(snap.metrics.length ? snap.metrics : [{ k: "—", v: "—" }, { k: "—", v: "—" }, { k: "—", v: "—" }, { k: "—", v: "—" }]).map(
          (m, i) => (
            <div key={i}>
              <dt className="font-mono text-[9.5px] tracking-[0.14em] text-white/40">{m.k}</dt>
              <dd className="mt-0.5 font-mono text-[15px] text-ink">{m.v}</dd>
            </div>
          ),
        )}
      </dl>
    </div>
  );
}
