import {
  BrainCircuit,
  Briefcase,
  LineChart,
  ScrollText,
} from "lucide-react";

export const features = [
  {
    id: 1,
    icon: <BrainCircuit className="w-10 h-10 mb-4 text-primary" />,
    title: "Intelligent Career Recommendations",
    description:
      "AI-generated career paths tailored to your skills, interests, and long-term goals.",
  },
  {
    id: 2,
    icon: <Briefcase className="w-10 h-10 mb-4 text-primary" />,
    title: "Interview Readiness",
    description:
      "Practice role-specific interview questions and receive feedback to build confidence and clarity.",
  },
  {
    id: 3,
    icon: <LineChart className="w-10 h-10 mb-4 text-primary" />,
    title: "Career Market Insights",
    description:
      "Discover industry trends, in-demand skills, and growth opportunities across roles.",
  },
  {
    id: 4,
    icon: <ScrollText className="w-10 h-10 mb-4 text-primary" />,
    title: "AI Resume Assistance",
    description:
      "Create resumes optimized for modern hiring systems with smart, role-aware suggestions.",
  },
];
