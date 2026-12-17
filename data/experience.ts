export interface Role {
  title: string;
  duration: string;
  location: string;
  role: string[];
  tags: string[];
  /** Short badge shown on the timeline. */
  badge?: string;
}

export interface Experience {
  company: string;
  logo: string;
  roles: Role[];
}

export const experiences: Experience[] = [
  {
    company: "Bajaj Finserv",
    logo: "/logos/bajaj.png",
    roles: [
      {
        title: "Data Scientist",
        duration: "Sep 2023 - Dec 2024",
        location: "Pune, India",
        badge: "$1.2M Recovered · 2h → 15m ETL",
        role: [
          "Built fuzzy decision tree models routing auto-rejected loan applications across 3 siloed verticals, recovering $1.2M in conversions within 6 months and boosting throughput by 35%.",
          "Cut open-banking data latency from 2 hours to 15 minutes via PySpark ETL into Delta Lake (3–15 GB daily).",
          "Reduced model degradation MTTR by 30% via automated PSI & CSI drift monitoring frameworks.",
          "Improved co-lending acquisition efficiency by 15% with CHAID credit risk scorecards and built PII-redacted Power BI risk dashboards for 45+ daily active users including C-suite executives.",
        ],
        tags: ["PySpark", "Delta Lake", "Databricks", "Azure", "PSI/CSI", "CHAID", "Power BI"],
      },
      {
        title: "Associate Data Scientist",
        duration: "Jan 2022 - Sep 2023",
        location: "Pune, India",
        badge: "$242K Unlocked Lending · 100K+/mo NLP",
        role: [
          "Built K-Means clustering workflow (11 behavioral sub-segments) with controlled experimentation pools, unlocking $242K in lending from auto-rejected segments.",
          "Automated 100K+ monthly call entries via multilingual spaCy NER PII-redaction and keyword extraction.",
          "Recovered 27% more usable training data across 1M+ profiles with Pydantic and Great Expectations.",
          "Lifted customer response by 14% using Markov Chain + XGBoost multi-channel contact orchestration.",
        ],
        tags: ["K-Means", "spaCy", "XGBoost", "Pydantic", "Great Expectations", "Markov Chains"],
      },
    ],
  },
];
