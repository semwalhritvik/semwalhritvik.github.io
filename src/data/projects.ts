export interface Project {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  category: string;
  tags: string[];
  impact: string;
  status: "In Progress" | "Deployed" | "Completed";
  links: {
    github?: string;
    demo?: string;
  };
  featured: boolean;
  year: number;
}

export const projects: Project[] = [
  {
    id: "email-mcp-pipeline",
    title: "Email Deduplication & MCP Notification Pipeline",
    description: "Engineered a Python-based ETL pipeline to ingest 83,000+ unstructured Enron emails into a normalized SQLite database. Bypassed memory bottlenecks by implementing SQL-based pre-filtering and fuzzy similarity scoring to execute deduplication under 25 seconds. Built a custom Model Context Protocol (MCP) server using FastMCP and smtplib for automated notifications of duplicate emails. Steered Claude Code for boilerplate code generation via constraint-driven prompting and deployed a robust CLI orchestrator.",
    thumbnail: "/projects/mcp-pipeline.jpg",
    category: "data-engineering",
    tags: ["Claude Code", "Python", "SQLite3", "FastMCP", "RapidFuzz", "Regex"],
    impact: "Executed deduplication of 83,000+ emails under 25 seconds",
    status: "Completed",
    links: {
      github: "https://github.com/semwalhritvik/ai_assisted_data_extraction",
    },
    featured: true,
    year: 2026,
  },
  {
    id: "equity-research-assistant",
    title: "Equity Research Assistant",
    description: "Mitigated the high risk of LLM hallucinations in equity related financial analysis by building a reliable semantic retrieval system to extract source grounded and verifiable insights in natural language from multimodal financial news. Architected a containerized RAG pipeline using LangChain and FAISS, utilizing the RAGAS evaluation framework to optimize chunking strategies and maximize context precision and answer relevance.",
    thumbnail: "/projects/credit_risk.png",
    category: "applied-ml",
    tags: ["Python", "Docker", "LangChain", "LangExtract", "FAISS", "OpenAI", "RAGAS", "Streamlit"],
    impact: "Maximized context precision and answer relevance for financial queries",
    status: "Completed",
    links: {
      github: "https://github.com/semwalhritvik/equity-research-assistant",
    },
    featured: true,
    year: 2025,
  },
  {
    id: "shifthappens-ml-observability",
    title: "ShiftHappens - ML Observability Platform",
    description: "Addressed the lack of affordable ML models monitoring for SMEs by designing a lightweight observability platform to detect silent model degradation and data drift in production environments. Engineered a serverless GCP ingestion pipeline and one click closed-loop remediation system via Airflow and Vertex AI, successfully detecting distribution shifts above 20% and reducing Mean Time to Recovery.",
    thumbnail: "/projects/algorhythm.png",
    category: "applied-ml",
    tags: ["GCP", "Terraform", "Streamlit", "REST APIs", "Airflow", "Vertex AI", "BigQuery"],
    impact: "Detects distribution shifts above 20% and reduces Mean Time to Recovery",
    status: "Completed",
    links: {
      github: "https://github.com/semwalhritvik/shift-happens",
    },
    featured: true,
    year: 2026,
  },
  {
    id: "utileyes-spatial-awareness",
    title: "Utileyes - Edge-AI Spatial Awareness System",
    description: "Developed an Edge-AI environment detection system for smart glasses to assist visually impaired individuals with real-time spatial awareness. Engineered a two-phase architecture: a memory-optimized YOLOv8-nano inference engine for live object detection, and a Spatial Sonar Engine that converts visual proximity and direction into intuitive audio cues via proximity-to-pitch mapping and stereo panning.",
    thumbnail: "/projects/utileyes.png",
    category: "applied-ml",
    tags: ["Computer Vision", "Edge AI", "YOLOv8", "DSP", "Accessibility", "OpenCV", "Real-Time Systems"],
    impact: "Zero-latency spatial audio feedback locked to video frame rate for accessibility",
    status: "Completed",
    links: {
      github: "https://github.com/semwalhritvik/Utileyes",
    },
    featured: false,
    year: 2025,
  },
  {
    id: "eeg-subject-invariant-decoding",
    title: "Subject-Invariant EEG Decoding",
    description: "Competed in the NeurIPS HBN-EEG Challenge to classify contrast changes across 80GB of multivariate time-series brain signals. Engineered a spatial-temporal neural network combining 2D spatial filters with an 8-expert Mixture of Experts DNN head to overcome Inter-Subject Variability that typically hurts BCI model generalization.",
    thumbnail: "/projects/eeg.png",
    category: "research",
    tags: ["Deep Learning", "PyTorch", "Mixture of Experts", "Signal Processing", "EEG", "BCI"],
    impact: "Reduced baseline RMSE from 0.391 to 0.3809 using leave-subject-out CV",
    status: "Completed",
    links: {
      github: "https://github.com/semwalhritvik/eeg-challenge",
    },
    featured: true,
    year: 2025,
  },
  {
    id: "credit-risk-prediction",
    title: "Credit Risk Prediction",
    description: "Built a two-stage classification pipeline using Random Forest for feature selection and Decision Trees for prediction to balance high accuracy with regulatory interpretability requirements.",
    thumbnail: "/projects/credit_risk.png",
    category: "finance",
    tags: ["Python", "TensorFlow", "Scikit-learn", "Streamlit", "PowerBI"],
    impact: "Achieved optimal performance while maintaining explainability; deployed with real-time GUI",
    status: "Completed",
    links: {
      github: "https://github.com/semwalhritvik/credit-risk-prediction",
    },
    featured: false,
    year: 2025,
  },
  {
    id: "watermarkd-ai",
    title: "Watermarkd - AI Watermark Generation",
    description: "Developed a dual-approach watermarking system using invisible semantic embeddings and stylometric feature extraction to robustly detect AI-generated content even after modification.",
    thumbnail: "/projects/watermarkd.png",
    category: "nlp",
    tags: ["NLP", "TensorFlow", "MLOps", "Docker", "GCP"],
    impact: "Achieved 95% detection accuracy against paraphrasing; scalable production deployment",
    status: "In Progress",
    links: {
      github: "https://github.com/semwalhritvik/watermarkd",
    },
    featured: true,
    year: 2025,
  },
  {
    id: "lighthouse-captcha",
    title: "Lighthouse CAPTCHA",
    description: "Created an accessible authentication system using mobile sensor data (accelerometer/gyroscope) to classify authentic phone lifting gestures, replacing visual puzzles for users with disabilities.",
    thumbnail: "/projects/lighthouse.png",
    category: "accessibility",
    tags: ["Mobile Sensors", "Scikit-learn", "Signal Processing", "Feature Engineering"],
    impact: "Reduced verification time to <3 seconds and eliminated accessibility barriers",
    status: "Completed",
    links: {
      github: "https://github.com/semwalhritvik/lighthouseapi",
    },
    featured: false,
    year: 2022,
  },
  {
    id: "solar-panel-cv",
    title: "Sky Region Detection for Solar Panels",
    description: "Designed a computer vision model using OpenCV and image segmentation to analyze sky visibility at various angles, optimizing solar panel placement for maximum energy capture.",
    thumbnail: "/projects/solar.png",
    category: "computer-vision",
    tags: ["OpenCV", "Computer Vision", "Image Processing", "NumPy"],
    impact: "Enabled data-driven positioning for improved installation ROI",
    status: "Completed",
    links: {
      github: "https://github.com/semwalhritvik/Sky-Region-Detection",
    },
    featured: false,
    year: 2022,
  },
];

export const categories = [
  { id: "all", label: "All Projects" },
  { id: "research", label: "Research" },
  { id: "ml-production", label: "ML Production" },
  { id: "analytics", label: "Analytics" },
  { id: "data-engineering", label: "Data Engineering" },
  { id: "applied-ml", label: "Applied ML" },
];
