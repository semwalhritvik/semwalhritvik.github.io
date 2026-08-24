export interface Role {
  title: string;
  duration: string;
  location: string;
  role: string[];
  tags: string[];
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
        role: [
          "Increased application processing throughput by 35% and minimized routing bottlenecks by engineering a real-time inference service on Azure/Databricks using fuzzy decision trees across 3 siloed departments.",
          "Reduced data latency from 2 hours to 15 mins by developing a specialized PySpark ETL pipeline on Databricks, extracting and transforming high-priority variables from open-banking data into a Delta Lake table.",
          "Reduced model degradation response time by 30% by implementing automated Population Stability Index (PSI) and Characteristic Stability Index (CSI) monitoring frameworks across loan portfolios to detect data drift and trigger retraining alerts.",
          "Improved co-lending product acquisition efficiency by 15% by collaborating with risk managers to optimize feature engineering pipelines and deploy CHAID-based credit risk scorecards utilizing bureau and behavioral data.",
          "Drove strategic risk-mitigation decisions for 45+ daily active users, including C-suite executives, by designing and maintaining automated Power BI dashboards that tracked default rates across customer segments using PII-redacted data."
        ],
        tags: ["Azure", "Databricks", "PySpark", "Power BI", "Machine Learning"],
      },
      {
        title: "Associate Data Scientist",
        duration: "Jan 2022 - Sep 2023",
        location: "Pune, India",
        role: [
          "Automated 100k+ manual data entries monthly and reduced agent follow-up overhead by building a secure NLP pipeline using spaCy for PII redaction (NER) and keyword extraction on multilingual call transcripts.",
          "Recovered 27% more usable training data by enriching 1M+ customer profiles with Credit Bureau and mobile app data, implementing Pydantic for schema validation and Great Expectations for automated pipeline quality checks.",
          "Improved customer response by 14% and reduced marketing overhead by developing an orchestration system utilizing Markov Chains to sequence optimal contact channels and XGBoost to predict high-propensity products.",
          "Unlocked a 12% increase in secondary lending pilot conversions by segmenting 'high-risk' auto-rejected populations into 11 distinct behavioral profiles using K-Means clustering to identify high-potential sub-segments."
        ],
        tags: ["NLP", "spaCy", "XGBoost", "Python", "Clustering"],
      }
    ],
  },
];
