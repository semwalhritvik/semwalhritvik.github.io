/** Single source of truth for identity, contact links and headline metrics. */

const GITHUB = "https://github.com/semwalhritvik";

export const profile = {
  name: "Hritvik Semwal",
  brand: "HRITVIK SEMWAL",
  subtitle: "DATA SCIENCE · ML INFRASTRUCTURE",
  headline: "Data Scientist",
  tagline:
    "Data Scientist with 3 years of production fintech experience at Bajaj Finserv, building real-time inference services, scalable pipelines, and drift-monitored ML systems that drive measured business lift.",
  focus:
    "Real-time inference services, scalable data pipelines, drift-monitored ML systems, and modern LLM / experimentation engineering.",
  location: "Boston, MA",
  workAuthorization: "Authorized to work in the United States",
  availability: "Open to remote roles and relocation",
  pill: "AUTHORIZED TO WORK IN UNITED STATES • OPEN TO REMOTE & RELOCATION",
  targetRoles: ["Data Scientist", "Machine Learning Engineer", "Analytics Engineer", "Data Engineer"],
  email: "semwal.h@northeastern.edu",
  github: GITHUB,
  linkedin: "https://www.linkedin.com/in/semwalhritvik/",
  site: "https://semwalhritvik.github.io/",
  siteSource: `${GITHUB}/semwalhritvik.github.io`,
} as const;

export const impactMetrics = [
  {
    value: "$1.2M",
    label: "Recovered Conversions",
    detail: "Fuzzy decision tree routing across 3 siloed verticals in 6 mos",
  },
  {
    value: "$242K",
    label: "Unlocked Lending Volume",
    detail: "K-Means 11-cluster segmentation & controlled experimentation pools",
  },
  {
    value: "2h → 15m",
    label: "Open-Banking Data Latency",
    detail: "PySpark ETL into Delta Lake (3–15 GB / 5K–10K apps daily)",
  },
  {
    value: "100K+ / mo",
    label: "Automated Call Entries",
    detail: "Multilingual spaCy NER PII-redaction & keyword extraction",
  },
];
