/**
 * Structured knowledge the Ask-AI assistant is grounded in.
 * The assistant answers ONLY from this file (plus the other files in /data it re-exports below).
 * Edit here to change what it can say.
 */
import { projects } from "./projects";
import { experiences } from "./experience";
import { education } from "./education";
import { skillsData } from "./skills";
import { profile, impactMetrics } from "./profile";
import { caseStudies as cases, microApps as apps } from "./case-studies";

export { profile, impactMetrics };

export const coreStrengths =
  "3 years of production fintech experience at Bajaj Finserv ($1.2M recovered conversions, $242K unlocked lending, real-time inference, PSI/CSI drift monitoring, PySpark/Delta Lake) combined with modern ML/LLM engineering (QLoRA fine-tuning, vLLM quantization, CUPED experimentation, dbt star schemas).";

export const caseStudies = cases.map((c) => ({
  id: c.id,
  title: c.title,
  badge: c.badge.toLowerCase(),
  role: c.role,
  stack: c.stack,
  question: `${c.question} ${c.note}`,
  pipeline: c.pipeline.map((n) => n.label),
  links: c.links.map((l) => `${l.label.replace(" ↗", "")}: ${l.href}`),
}));

export const microApps = apps.map((m) => ({
  title: m.title,
  stack: m.stack,
  summary: m.blurb.replace(/\.$/, ""),
}));

// The ML Observability case study already appears above; avoid listing it twice.
export const allProjects = projects.filter((p) => p.id !== "shifthappens-ml-observability").map((p) => ({
  id: p.id,
  title: p.title,
  summary: p.description,
  impact: p.impact,
  stack: p.tags,
  status: p.status,
  year: p.year,
  github: p.links.github,
  demo: p.links.demo,
}));

export { experiences, education, skillsData };

/** Authored answers for questions we expect. `keywords` drive free-text matching. */
export const faqs: { id: string; question: string; keywords: string[]; answer: string }[] = [
  {
    id: "uplift-evaluation",
    question: "Why did you use Qini/AUUC instead of accuracy on the uplift model?",
    keywords: ["qini", "auuc", "accuracy", "uplift", "metric", "metrics", "cuped", "criteo", "treatment", "evaluate", "evaluation", "variance"],
    answer:
      "Because accuracy answers the wrong question. An uplift model has to find customers who convert because of the marketing treatment, not customers who would have bought anyway, and you can never observe both outcomes for the same person. Raw accuracy rewards flagging likely buyers, which are mostly organic.\n\nQini and AUUC curves rank customers by predicted incremental effect and measure how much extra conversion you get by treating the top slice, so they judge the targeting decision itself. On the Criteo Uplift dataset (~14M rows) I also applied CUPED covariate adjustment, which cut the lift confidence interval width by 16%.",
  },
  {
    id: "signal-tuner",
    question: "How does the 3-channel NLP Signal Tuner work?",
    keywords: ["signal", "tuner", "nlp", "channel", "channels", "websocket", "sse", "stream", "streaming", "bluesky", "wikipedia", "hacker", "news", "instrument", "live"],
    answer:
      "It is a live instrument in the hero that taps three public, keyless data feeds, entirely in the browser:\n\n• CH 01 Bluesky: a WebSocket to the Jetstream firehose, counting posts, posts/sec, active languages, the share of posts ending in “?”, and a tired-vs-excited mood ratio.\n• CH 02 Wikipedia (default): a Server-Sent Events (EventSource) subscription to recent changes, computing edits/sec, bot-vs-human share, active wiki languages and the latest human-edited article.\n• CH 03 Hacker News: REST polling of the top stories every 60 seconds for front-page comment velocity and an AI/Agents vs Hiring/Jobs keyword tension.\n\nRates use a rolling 5-second window, and the waveform amplitude follows live activity (and your cursor). If a browser blocks the connection or a feed stays silent for 6 seconds, it falls back to a clearly labelled SIMULATED stream.",
  },
  {
    id: "availability",
    question: "Are you open to remote or relocation?",
    keywords: ["remote", "relocation", "relocate", "location", "based", "boston", "visa", "authorized", "authorization", "sponsorship", "work", "hybrid", "onsite", "available", "availability"],
    answer: `Based in ${profile.location}. ${profile.workAuthorization}, and ${profile.availability.toLowerCase()}.`,
  },
  {
    id: "target-roles",
    question: "What roles are you looking for?",
    keywords: ["roles", "role", "looking", "seeking", "position", "positions", "target", "hire", "hiring", "job", "opportunity", "opportunities"],
    answer: `Target roles: ${profile.targetRoles.join(", ")}.`,
  },
  {
    id: "strengths",
    question: "What are your core strengths?",
    keywords: ["strengths", "strength", "strong", "best", "good", "expertise", "specialty", "specialize", "why", "stand", "unique", "fintech", "experience", "years"],
    answer: `${coreStrengths}`,
  },
  {
    id: "automation",
    question: "How does the site update itself?",
    keywords: ["automation", "automated", "update", "self-updating", "ci", "cd", "github", "actions", "nightly", "deploy", "sync", "posthog", "analytics", "telemetry"],
    answer:
      "A nightly GitHub Actions workflow runs a script that pulls GitHub repo and commit counts, refreshes data/sync-meta.json with a new timestamp, commits it, and triggers the Pages deploy. The navbar and footer read that timestamp. Project-link clicks and CV downloads are counted live in the telemetry bar, and can optionally be forwarded to PostHog when a key is configured.",
  },
  {
    id: "contact-resume",
    question: "Where can I get your resume or contact you?",
    keywords: ["resume", "cv", "pdf", "download", "contact", "email", "reach", "linkedin", "github", "message"],
    answer: `Email: ${profile.email}\nLinkedIn: ${profile.linkedin}\nGitHub: ${profile.github}\n\nUse “Download CV (PDF)” in the top bar for the full resume, or “Download 1 Page Resume (PDF)” in the timeline section for a one-page print-ready version.`,
  },
];
