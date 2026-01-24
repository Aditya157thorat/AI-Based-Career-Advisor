"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Trophy, Clock, BarChart3, Loader2, Zap } from "lucide-react";
import { useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";

export default function InterviewPage() {
  const { getToken } = useAuth();
  const [userStats, setUserStats] = useState({
    interviewsCompleted: 0,
    averageScore: 0,
    totalPracticeHours: 0,
    nextGoal: 85,
  });
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch available tests from backend
  useEffect(() => {
    const fetchTests = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/tests");
        if (!response.ok) throw new Error("Failed to fetch tests");
        
        const data = await response.json();
        setTests(data.tests || []);
      } catch (err) {
        console.error("Error fetching tests:", err);
        setError("Failed to load tests");
      } finally {
        setLoading(false);
      }
    };

    fetchTests();
  }, []);

  // Fetch user stats (placeholder for now)
  useEffect(() => {
    const fetchUserStats = async () => {
      try {
        const token = await getToken();
        if (!token) return;

        // TODO: Implement user stats endpoint
        // For now, use placeholder data
        setUserStats({
          interviewsCompleted: 0,
          averageScore: 0,
          totalPracticeHours: 0,
          nextGoal: 85,
        });
      } catch (err) {
        console.error("Error fetching user stats:", err);
      }
    };

    fetchUserStats();
  }, [getToken]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center">
        <h1 className="text-6xl font-bold gradient-title mb-4">Interview Practice</h1>
        <p className="text-xl text-muted-foreground mb-8">{error}</p>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  return (
    <div>
      {/* Page title and description */}
      <div className="mb-12 space-y-3 text-center">
        <h1 className="text-5xl md:text-6xl font-bold gradient-title text-center">Interview Practice</h1>
        <p className="text-lg text-muted-foreground text-center mx-auto">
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

      {/* Available Tests */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-6">Available Mock Tests</h2>
        {tests.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-muted-foreground">No mock tests available at the moment.</p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Primary CTA */}
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-8 mb-8">
              <h2 className="text-2xl font-bold mb-3">Ready to Practice?</h2>
              <p className="text-muted-foreground mb-6">
                Choose from our available mock tests and start improving your interview skills today.
              </p>
              <div className="flex gap-4">
                <Link href="/interview/select">
                  <Button size="lg" className="px-8 py-6 text-base font-semibold">
                    Start Practice
                  </Button>
                </Link>
                <Link href="/interview/quick">
                  <Button size="lg" variant="outline" className="px-8 py-6 text-base font-semibold">
                    <Zap className="h-4 w-4 mr-2" />
                    Quick Test
                  </Button>
                </Link>
              </div>
            </div>

            {/* Test Cards - Informational Only */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tests.map((test) => (
                <Card key={test.id} className="flex flex-col">
                  <CardHeader>
                    <CardTitle>{test.title}</CardTitle>
                    <CardDescription>{test.category} Test</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{test.total_questions} Questions</Badge>
                        <Badge variant="secondary">{test.category}</Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">{test.time} minutes</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Max Score:</span>
                        <span className="font-medium">{test.total_marks} points</span>
                      </div>
                      <div className="pt-2 border-t">
                        <p className="text-sm text-muted-foreground">
                          Click "Start Practice" above to view and select from available tests, or try a "Quick Test" for a rapid assessment.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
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
