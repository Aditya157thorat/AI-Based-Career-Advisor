// UI-ONLY PHASE: Interview practice landing page with dummy data
// BACKEND & PERFORMANCE TRACKING WILL BE ADDED HERE LATER
// (e.g., fetch user stats, past interviews, recommendations)

"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Trophy, Clock, BarChart3 } from "lucide-react";

export default function InterviewPage() {
  // Dummy user stats for UI/demo purposes
  const userStats = {
    interviewsCompleted: 3,
    averageScore: 78,
    totalPracticeHours: 5.5,
    nextGoal: 85,
  };

  // Dummy practice modes
  const practiceModes = [
    {
      id: 1,
      title: "Mock Interview",
      description: "Full-length simulated interview with AI-powered feedback",
      questions: 5,
      duration: "20-30 min",
      difficulty: "Intermediate",
      link: "/interview/mock",
    },
    {
      id: 2,
      title: "Quick Practice",
      description: "Rapid-fire single questions to build confidence",
      questions: 3,
      duration: "5-10 min",
      difficulty: "All Levels",
      link: "/interview/mock",
    },
    {
      id: 3,
      title: "Role-Specific",
      description: "Practice interviews tailored to specific job roles",
      questions: 5,
      duration: "15-25 min",
      difficulty: "Varies",
      link: "/interview/mock",
    },
  ];

  return (
    <div>
      {/* Page title and description */}
      <div className="mb-12">
        <h1 className="text-6xl font-bold gradient-title mb-4">Interview Practice</h1>
        <p className="text-xl text-muted-foreground max-w-2xl">
          Prepare for your next opportunity with AI-powered mock interviews. Practice answering real questions, get instant feedback, and build confidence.
        </p>
      </div>

      {/* User Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Interviews Done</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userStats.interviewsCompleted}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <Trophy className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userStats.averageScore}%</div>
            <p className="text-xs text-muted-foreground">Goal: {userStats.nextGoal}%</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Practice Time</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userStats.totalPracticeHours}h</div>
            <p className="text-xs text-muted-foreground">Total invested</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Progress</CardTitle>
            <BarChart3 className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+7%</div>
            <p className="text-xs text-muted-foreground">From last week</p>
          </CardContent>
        </Card>
      </div>

      {/* Primary CTA */}
      <div className="bg-primary/5 border border-primary/20 rounded-lg p-8 mb-12">
        <h2 className="text-2xl font-bold mb-3">Ready to Practice?</h2>
        <p className="text-muted-foreground mb-6">
          Start a full mock interview now and get detailed feedback on your responses.
        </p>
        <Link href="/interview/mock">
          <Button size="lg" className="px-8 py-6 text-base font-semibold">
            Start Mock Interview
          </Button>
        </Link>
      </div>

      {/* Practice Modes */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-6">Practice Modes</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {practiceModes.map((mode) => (
            <Card key={mode.id} className="flex flex-col hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle>{mode.title}</CardTitle>
                <CardDescription>{mode.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-between">
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{mode.questions} Questions</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">{mode.duration}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{mode.difficulty}</Badge>
                  </div>
                </div>
                <Link href={mode.link} className="w-full">
                  <Button variant="outline" className="w-full">
                    Start {mode.title}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Secondary CTA - Performance Review */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Review Your Performance</CardTitle>
          <CardDescription>
            Analyze past interviews, track improvement, and identify areas for growth
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="ghost" className="gap-2">
            View Past Interviews →
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
