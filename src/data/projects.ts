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
    id: "shifthappens-ml-observability",
    title: "ShiftHappens - ML Observability Platform",
    description: "Designed a lightweight observability platform to detect silent model degradation and data drift in production ML systems, addressing the lack of affordable monitoring solutions for SMEs. Engineered a serverless GCP ingestion pipeline with one-click closed-loop remediation via Airflow and Vertex AI.",
    thumbnail: "/projects/algorhythm.png",
    category: "applied-ml",
    tags: ["MLOps", "GCP", "Airflow", "Vertex AI", "Streamlit", "Data Drift Detection"],
    impact: "Detects distribution shifts >20% and reduces Mean Time to Recovery",
    status: "In Progress",
    links: {
      github: "https://github.com/semwalhritvik/shift-happens",
    },
    featured: true,
    year: 2026,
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
    id: "equity-research-assistant",
    title: "Equity Research Assistant",
    description: "Built a reliable semantic retrieval system to extract source-grounded, verifiable insights from multimodal financial news, mitigating hallucination risks in equity-related financial analysis. Architected a containerized RAG pipeline using LangChain and FAISS with RAGAS evaluation to optimize chunking strategies.",
    thumbnail: "/projects/equity-rag.png",
    category: "applied-ml",
    tags: ["RAG", "LangChain", "FAISS", "Docker", "OpenAI", "RAGAS", "Streamlit"],
    impact: "Maximized context precision and answer relevance for financial queries",
    status: "Completed",
    links: {
      github: "https://github.com/semwalhritvik/equity-research-assistant",
    },
    featured: true,
    year: 2025,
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
      github: "https://github.com/semwalhritvik/utileyes",
    },
    featured: false,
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
  // {
  //   id: "healthcare-readmission",
  //   title: "Healthcare Readmission Prediction",
  //   description: "Built a comprehensive risk stratification system using ensemble models and survival analysis to predict hospital readmissions, utilizing SHAP values for clinical interpretability.",
  //   thumbnail: "/projects/healthcare.jpg",
  //   category: "healthcare",
  //   tags: ["XGBoost", "SHAP", "Survival Analysis", "Apache Spark", "PostgreSQL"],
  //   impact: "Achieved 87% AUC for 30-day readmission prediction on 50K+ records",
  //   status: "Completed",
  //   links: {
  //     github: "https://github.com/semwalhritvik",
  //   },
  //   featured: false,
  //   year: 2025,
  // },
  // {
  //   id: "ecommerce-growth",
  //   title: "E-commerce Customer Analytics",
  //   description: "Developed an integrated growth platform implementing RFM segmentation, churn prediction, and dynamic pricing algorithms to optimize customer lifecycle and retention.",
  //   thumbnail: "/projects/ecommerce.jpg",
  //   category: "marketing",
  //   tags: ["XGBoost", "RFM Analysis", "A/B Testing", "CLV Modeling", "Apache Airflow"],
  //   impact: "92% churn prediction accuracy and 18% retention improvement",
  //   status: "Completed",
  //   links: {
  //     github: "https://github.com/semwalhritvik",
  //   },
  //   featured: false,
  //   year: 2025,
  // },
];

export const categories = [
  { id: "all", label: "All Projects" },
  { id: "research", label: "Research" },
  { id: "ml-production", label: "ML Production" },
  { id: "analytics", label: "Analytics" },
  { id: "data-engineering", label: "Data Engineering" },
  { id: "applied-ml", label: "Applied ML" },
];
