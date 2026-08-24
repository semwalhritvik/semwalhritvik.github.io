export interface Skill {
  name: string;
  level: number;
  icon: string;
}

export interface SkillCategory {
  category: string;
  skills: Skill[];
}

export const skillsData: SkillCategory[] = [
  {
    category: "Languages & Libraries",
    skills: [
      { name: "Python", level: 95, icon: "code" },
      { name: "SQL", level: 90, icon: "database" },
      { name: "Pandas/NumPy", level: 90, icon: "table" },
      { name: "Scikit-learn", level: 85, icon: "brain" },
      { name: "PyTorch/TensorFlow", level: 80, icon: "cpu" },
    ],
  },
  {
    category: "LLM & Retrieval Systems",
    skills: [
      { name: "LangChain", level: 90, icon: "link" },
      { name: "OpenAI API", level: 90, icon: "zap" },
      { name: "Hugging Face", level: 85, icon: "box" },
      { name: "FAISS/Chroma", level: 80, icon: "database" },
    ],
  },
  {
    category: "Statistical & ML Methods",
    skills: [
      { name: "A/B Testing", level: 85, icon: "bar-chart" },
      { name: "Ensemble Models", level: 90, icon: "git-branch" },
      { name: "Time Series", level: 85, icon: "activity" },
      { name: "NLP", level: 90, icon: "message-square" },
    ],
  },
  {
    category: "Data Eng. & MLOps",
    skills: [
      { name: "Databricks/PySpark", level: 90, icon: "cloud" },
      { name: "Azure/GCP", level: 85, icon: "server" },
      { name: "Apache Airflow", level: 80, icon: "wind" },
      { name: "Docker", level: 85, icon: "hard-drive" },
    ],
  },
];
