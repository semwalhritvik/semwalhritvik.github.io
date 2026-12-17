export interface Education {
  institution: string;
  logo: string;
  degree: string;
  specialization?: string;
  duration: string;
  location: string;
  gpa: string;
  highlights: string[];
  tags: string[];
  /** Short badge shown on the timeline. */
  badge?: string;
}

export const education: Education[] = [
  {
    institution: "Northeastern University",
    logo: "/logos/northeastern.png",
    degree: "Master of Science in Data Science",
    duration: "Jan 2025 - Dec 2026",
    badge: "LLMs · MLOps · Deep Learning",
    location: "Boston, MA",
    gpa: "In Progress",
    highlights: [
      "Relevant Coursework: Data Mining, Machine Learning, Deep Learning, LLMs, MLOps",
    ],
    tags: ["Deep Learning", "LLMs", "Machine Learning", "Data Science"],
  },
  {
    institution: "Vellore Institute of Technology",
    logo: "/logos/vit.png",
    degree: "Bachelor of Technology in Computer Science",
    duration: "May 2018 - May 2022",
    location: "Bhopal, India",
    gpa: "8.81/10",
    highlights: [
      "B.Tech in Computer Science",
    ],
    tags: ["Computer Science", "Engineering"],
  },
];
