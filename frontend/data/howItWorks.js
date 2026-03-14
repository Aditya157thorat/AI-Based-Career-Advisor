import { UserPlus, FileEdit, Users, LineChart } from "lucide-react";

export const howItWorks = [
  {
    title: "Build Your Career Profile",
    description:
      "Share your background, skills, interests, and goals to create a complete career profile.",
    icon: <UserPlus className="w-8 h-8 text-primary" />,
  },
  {
    title: "AI Understands Your Strengths",
    description:
      "Aivise analyzes your profile using skill demand, role requirements, and market trends.",
    icon: <FileEdit className="w-8 h-8 text-primary" />,
  },
  {
    title: "Explore Career Directions",
    description:
      "Get tailored career paths, role insights, and learning recommendations that fit you.",
    icon: <Users className="w-8 h-8 text-primary" />,
  },
  {
    title: "Move Forward with Confidence",
    description:
      "Track progress, refine your skills, and make informed career decisions with clarity.",
    icon: <LineChart className="w-8 h-8 text-primary" />,
  },
];
