import { UserPlus, FileEdit, Users, LineChart } from "lucide-react";

export const howItWorks = [
  {
    title: "Create Your Career Profile",
    description: "Enter your education, skills, interests, and career goals to build a complete profile.",
    icon: <UserPlus className="w-8 h-8 text-primary" />,
  },
  {
    title: "AI Analyzes Your Potential",
    description: "Our AI evaluates your profile using market trends and skill-demand insights.",
    icon: <FileEdit className="w-8 h-8 text-primary" />,
  },
  {
    title: "Get Career Recommendations",
    description: "Receive personalized career paths, learning suggestions, and role guidance.",
    icon: <Users className="w-8 h-8 text-primary" />,
  },
  {
    title: "Plan and Grow Confidently",
    description: "Track progress, improve skills, and make informed career decisions with clarity.",
    icon: <LineChart className="w-8 h-8 text-primary" />,
  },
];
