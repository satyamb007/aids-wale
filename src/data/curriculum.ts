import type { ResourceCategory } from "@/types";

export interface SubjectDefinition {
  code: string;
  name: string;
  semester: number;
}

export const BRANCH_NAME = "AI & Data Science" as const;

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export const UNITS = [
  "Unit 1",
  "Unit 2",
  "Unit 3",
  "Unit 4",
  "Unit 5",
  "Unit 6",
  "Full Syllabus",
] as const;

export const RESOURCE_CATEGORIES: ResourceCategory[] = [
  "Lecture Notes",
  "PDF Notes",
  "Assignments",
  "Question Banks",
  "Previous Year Papers",
  "Practical Files",
  "Study Materials",
];

export const DEFAULT_DIVISIONS = [
  "FE-AIDS-A",
  "FE-AIDS-B",
  "SE-AIDS-A",
  "SE-AIDS-B",
  "TE-AIDS-A",
  "TE-AIDS-B",
  "BE-AIDS-A",
  "BE-AIDS-B",
];

export const DEFAULT_ACADEMIC_YEARS = [
  "2026-27",
  "2025-26",
  "2024-25",
  "2023-24",
];

export const SUBJECTS_BY_SEMESTER: Record<number, SubjectDefinition[]> = {
  1: [
    { code: "AIDS101", name: "Engineering Mathematics I", semester: 1 },
    { code: "AIDS102", name: "Programming for Problem Solving (C)", semester: 1 },
    { code: "AIDS103", name: "Engineering Physics", semester: 1 },
    { code: "AIDS104", name: "Basic Electrical & Electronics", semester: 1 },
  ],
  2: [
    { code: "AIDS201", name: "Engineering Mathematics II", semester: 2 },
    { code: "AIDS202", name: "OOPS with Java", semester: 2 },
    { code: "AIDS203", name: "Digital Logic & Computer Architecture", semester: 2 },
    { code: "AIDS204", name: "Python for Data Science", semester: 2 },
  ],
  3: [
    { code: "AIDS301", name: "Discrete Mathematics", semester: 3 },
    { code: "AIDS302", name: "Data Structures & Algorithms", semester: 3 },
    { code: "AIDS303", name: "Database Management Systems", semester: 3 },
    { code: "AIDS304", name: "Statistics & Probability for AI", semester: 3 },
  ],
  4: [
    { code: "AIDS401", name: "Operating Systems", semester: 4 },
    { code: "AIDS402", name: "Artificial Intelligence Foundations", semester: 4 },
    { code: "AIDS403", name: "Design & Analysis of Algorithms", semester: 4 },
    { code: "AIDS404", name: "Data Warehousing & Mining", semester: 4 },
  ],
  5: [
    { code: "AIDS501", name: "Machine Learning", semester: 5 },
    { code: "AIDS502", name: "Computer Networks", semester: 5 },
    { code: "AIDS503", name: "Big Data Analytics", semester: 5 },
    { code: "AIDS504", name: "Web & API Engineering", semester: 5 },
  ],
  6: [
    { code: "AIDS601", name: "Deep Learning & Neural Networks", semester: 6 },
    { code: "AIDS602", name: "Natural Language Processing", semester: 6 },
    { code: "AIDS603", name: "Cloud Computing for Data Science", semester: 6 },
    { code: "AIDS604", name: "Data Visualization & BI", semester: 6 },
  ],
  7: [
    { code: "AIDS701", name: "Computer Vision & Pattern Recognition", semester: 7 },
    { code: "AIDS702", name: "MLOps & Production AI Systems", semester: 7 },
    { code: "AIDS703", name: "Reinforcement Learning", semester: 7 },
    { code: "AIDS704", name: "AI Ethics & Governance", semester: 7 },
  ],
  8: [
    { code: "AIDS801", name: "Generative AI & Foundation Models", semester: 8 },
    { code: "AIDS802", name: "Distributed Machine Learning", semester: 8 },
    { code: "AIDS803", name: "Capstone Project & Research Seminar", semester: 8 },
  ],
};

export const ALL_SUBJECTS: SubjectDefinition[] = Object.values(
  SUBJECTS_BY_SEMESTER
).flat();

