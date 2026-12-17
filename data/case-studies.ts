/** The three featured case studies. Used by the page, the resume and the AI assistant. */

const GH = "https://github.com/semwalhritvik";

export interface PipelineNode {
  n: string;
  label: string;
  specs: string[];
}

export interface CaseStudy {
  id: string;
  anchor: string;
  title: string;
  badge: string;
  role: string;
  stack: string[];
  question: string;
  /** A word inside `question` to render in italics (optional). */
  emphasis?: string;
  /** Rest of the problem statement: what was built / how it was evaluated. */
  note: string;
  pipeline: PipelineNode[];
  links: { label: string; href: string; key: string; type: "Live" | "GitHub" | "Notebook" }[];
  /** Short resume line. */
  resume: string;
}

export const caseStudies: CaseStudy[] = [
  {
    id: "ml-observability",
    anchor: "project-observability",
    title: "ML Observability Platform",
    badge: ">20% DRIFT DETECTION · CLOSED-LOOP VERTEX AI RETRAINING",
    role: "ML Infrastructure Engineer",
    stack: ["GCP (Pub/Sub, BigQuery, Cloud Scheduler, Vertex AI)", "Terraform", "Airflow", "Streamlit", "REST APIs"],
    question:
      "How can teams detect silent model degradation and data drift in production without expensive enterprise MLOps tooling?",
    note: "Built a serverless observability platform with 1-click closed-loop remediation, catching >20% distribution shifts and cutting Mean Time to Recovery.",
    pipeline: [
      { n: "01", label: "Inference Logs", specs: ["Prediction and feature logs", "From the deployed model"] },
      { n: "02", label: "GCP Pub/Sub & BigQuery", specs: ["Serverless ingestion (Pub/Sub)", "Stored and queried in BigQuery", "Provisioned with Terraform"] },
      { n: "03", label: "Drift Engine (>20% Shift)", specs: ["Compares live vs. baseline distributions", "Flags shifts above 20%"] },
      { n: "04", label: "Airflow & Vertex AI Retrain", specs: ["Scheduled via Cloud Scheduler / Airflow", "1-click closed-loop retraining on Vertex AI"] },
      { n: "05", label: "Streamlit Observability UI", specs: ["Drift status in one view", "Triggers remediation"] },
    ],
    links: [
      { key: "github", type: "GitHub", label: "GitHub", href: `${GH}/shift-happens` },
      { key: "architecture", type: "Live", label: "Live App / Architecture ↗", href: `${GH}/shift-happens/blob/main/Model-Deployment/README.md` },
    ],
    resume:
      "Serverless GCP observability platform with 1-click closed-loop Vertex AI retraining; detects >20% distribution shifts and cuts Mean Time to Recovery.",
  },
  {
    id: "uplift-modeling",
    anchor: "project-uplift",
    title: "Uplift Modeling for Targeted Campaigns",
    badge: "-16% LIFT CONFIDENCE INTERVAL WIDTH (CUPED)",
    role: "Data Scientist & Experimentation Lead",
    stack: ["Python", "LightGBM", "PySpark", "Snowflake", "dbt", "Airflow", "scikit-learn"],
    question:
      "How do we isolate customers who convert because of a marketing treatment rather than organic buyers across ~14M rows (Criteo Uplift dataset)?",
    emphasis: "because",
    note: "Evaluated targeting via Qini and AUUC curves rather than raw accuracy, applying CUPED covariate adjustment to reduce variance.",
    pipeline: [
      { n: "01", label: "Snowflake (~14M Rows)", specs: ["Criteo Uplift dataset", "~14M rows"] },
      { n: "02", label: "dbt Lift Metrics", specs: ["Lift metrics modeled in dbt"] },
      { n: "03", label: "CUPED Variance Reduction (-16% CI)", specs: ["Covariate adjustment", "-16% lift confidence interval width"] },
      { n: "04", label: "LightGBM T-Learner", specs: ["Separate treated / control models", "Estimates per-customer treatment effect"] },
      { n: "05", label: "Qini / AUUC & Airflow", specs: ["Targeting judged by Qini and AUUC", "Orchestrated with Airflow"] },
    ],
    links: [
      { key: "github", type: "GitHub", label: "GitHub", href: `${GH}/uplift-modeling` },
      { key: "notebook", type: "Notebook", label: "Notebook ↗", href: `${GH}/uplift-modeling/blob/main/criteo-uplift-modelling.ipynb` },
    ],
    resume:
      "CUPED-adjusted uplift modeling (LightGBM T-Learner) on ~14M Criteo rows, evaluated with Qini/AUUC; cut lift confidence interval width by 16%.",
  },
  {
    id: "streaming-revenue-forecasting",
    anchor: "project-streaming",
    title: "Streaming Revenue Forecasting",
    badge: "REAL-TIME STREAMING INGESTION & REVENUE FORECASTING",
    role: "Data Scientist & Data Engineer",
    stack: ["Python", "Streaming Ingestion", "Time Series Forecasting", "SQL", "Docker"],
    question:
      "How can revenue and operations teams forecast short-horizon demand continuously as transaction events arrive rather than waiting for overnight batch runs?",
    note: "Built an end-to-end streaming ingestion and time-series forecasting pipeline for live revenue projection.",
    pipeline: [
      { n: "01", label: "Live Event Stream", specs: ["Transaction events arrive continuously"] },
      { n: "02", label: "Windowed Aggregation", specs: ["Short-horizon windows over incoming events"] },
      { n: "03", label: "Feature Store", specs: ["Aggregates kept as model features"] },
      { n: "04", label: "Time-Series Forecaster", specs: ["Short-horizon demand forecast"] },
      { n: "05", label: "Live Forecast Dashboard", specs: ["Continuously updated revenue projection"] },
    ],
    links: [{ key: "github", type: "GitHub", label: "GitHub", href: `${GH}/streaming-revenue-forecasting` }],
    resume:
      "End-to-end streaming ingestion and time-series forecasting pipeline for live, short-horizon revenue projection.",
  },
];

export type MicroFilter = "All" | "LLMs & Vision" | "Data & dbt" | "Streaming";

export const microApps: { title: string; stack: string[]; blurb: string; tags: MicroFilter[] }[] = [
  {
    title: "Corporate Spend Analytics Engine",
    stack: ["Snowflake", "dbt-core", "BigQuery", "Looker Studio"],
    blurb: "Star schema & automated dbt freshness SLAs cutting out-of-policy spend detection time by 92% across 500K+ txns.",
    tags: ["Data & dbt"],
  },
  {
    title: "SLM Intent Classifier (Low-Latency Routing)",
    stack: ["PyTorch", "Unsloth QLoRA", "Qwen2.5-1.5B", "vLLM INT4"],
    blurb: "Fine-tuned and quantized 1.5B model on Banking77, lifting macro-F1 while cutting peak VRAM and p95 latency.",
    tags: ["LLMs & Vision"],
  },
  {
    title: "Real-Time Clickstream Pipeline",
    stack: ["Apache Kafka", "Spark Structured Streaming", "AWS S3/Glue", "Airflow"],
    blurb: "Event-driven streaming pipeline replaying 100M+ e-commerce events into partitioned Parquet/Delta tables.",
    tags: ["Streaming", "Data & dbt"],
  },
  {
    title: "Image-to-Structured-Data Extraction",
    stack: ["Qwen2-VL-2B", "LoRA", "OpenCV", "FastAPI", "Docker"],
    blurb: "Vision-language receipt parser (CORD-v2) with GitHub Actions CI gating against field-level F1 regressions.",
    tags: ["LLMs & Vision"],
  },
];
