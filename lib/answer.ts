import {
  allProjects, caseStudies, coreStrengths, experiences, education, faqs, impactMetrics, microApps, profile, skillsData,
} from "@/data/portfolio-knowledge";

/**
 * Tiny keyword retriever over the structured knowledge file. No model, no network:
 * every reply is assembled from data/portfolio-knowledge.ts.
 */

const STOP = new Set(
  "a an the is are was were be been do does did you your yours i me my we our of to in on for with and or but about how what why when where who which tell can could would should please any it its this that these those at by from as into than then so if".split(" "),
);

const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9+#.]/g, "").replace(/(ing|ed|es|s)$/, "");
const tokens = (s: string) => s.split(/\s+/).map(norm).filter((w) => w.length > 1 && !STOP.has(w));

type Entry = { key: Set<string>; title: Set<string>; body: Set<string>; answer: string };
const mk = (keys: string[], title: string, body: string, answer: string): Entry => ({
  key: new Set(keys.flatMap((k) => tokens(k))),
  title: new Set(tokens(title)),
  body: new Set(tokens(body)),
  answer,
});

let index: Entry[] | null = null;
function build(): Entry[] {
  const out: Entry[] = [];

  for (const f of faqs) out.push(mk(f.keywords, f.question, "", f.answer));

  out.push(
    mk(
      ["impact", "metrics", "results", "numbers", "achievements", "summary", "about", "yourself", "introduce"],
      profile.name,
      profile.focus,
      `${profile.name} is a ${profile.headline} based in ${profile.location}. ${coreStrengths}\nHeadline results:\n` +
        impactMetrics.map((m) => `• ${m.value} ${m.label} — ${m.detail}`).join("\n"),
    ),
  );

  for (const c of caseStudies) {
    out.push(
      mk(
        [c.title, c.badge, ...c.stack, "case", "study", "featured"],
        c.title,
        `${c.question} ${c.role}`,
        `${c.title} (${c.badge}). Role: ${c.role}. Stack: ${c.stack.join(", ")}.\nThe question: “${c.question}”` +
          `\nPipeline: ${c.pipeline.join(" → ")}.` + (c.links.length ? `\n${c.links.join("\n")}` : ""),
      ),
    );
  }

  for (const m of microApps) {
    out.push(mk([...m.stack, "micro", "app", "prototype", "weekly", "streamlit"], m.title, m.summary, `${m.title} (${m.stack.join(" · ")}): ${m.summary}.`));
  }

  for (const p of allProjects) {
    out.push(
      mk(
        p.stack,
        p.title,
        p.summary,
        `${p.title} (${p.year}, ${p.status}). ${p.impact}.\nStack: ${p.stack.join(", ")}.\n${p.summary}` +
          (p.github ? `\nCode: ${p.github}` : "") + (p.demo ? `\nDemo: ${p.demo}` : ""),
      ),
    );
  }

  for (const e of experiences) {
    out.push(
      mk(
        [e.company, "experience", "work", "job", "role", "employer", "career", "background"],
        e.company,
        e.roles.map((r) => `${r.title} ${r.tags.join(" ")}`).join(" "),
        e.roles.map((r) => `${r.title} at ${e.company} (${r.duration}, ${r.location}):\n• ${r.role.join("\n• ")}`).join("\n\n"),
      ),
    );
  }

  out.push(
    mk(
      ["education", "degree", "university", "school", "masters", "bachelor", "gpa", "studied", "study"],
      "Education",
      education.map((e) => e.institution + " " + e.degree).join(" "),
      education.map((e) => `${e.degree}, ${e.institution} (${e.duration})${e.gpa ? ` — GPA ${e.gpa}` : ""}`).join("\n"),
    ),
  );

  out.push(
    mk(
      ["skills", "stack", "tools", "technologies", "tech", "languages", "proficient", "know"],
      "Skills",
      skillsData.flatMap((c) => c.skills.map((s) => s.name)).join(" "),
      skillsData.map((c) => `${c.category}: ${c.skills.map((s) => s.name).join(", ")}`).join("\n"),
    ),
  );

  return out;
}

export const FALLBACK =
  "I can only answer from what is on this portfolio: projects, stack, metrics, experience, education, availability and how the site works. Try one of the suggested questions, or ask about a specific project or tool.";

export function answerQuestion(q: string): string {
  const query = tokens(q);
  if (!query.length) return FALLBACK;

  index ??= build();

  // exact match on an authored question wins
  const exact = faqs.find((f) => f.question.toLowerCase() === q.trim().toLowerCase());
  if (exact) return exact.answer;

  let best: Entry | null = null;
  let bestScore = 0;
  for (const e of index) {
    let score = 0;
    for (const t of query) {
      if (e.key.has(t)) score += 3;
      else if (e.title.has(t)) score += 2;
      else if (e.body.has(t)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = e;
    }
  }
  return best && bestScore >= 3 ? best.answer : FALLBACK;
}
