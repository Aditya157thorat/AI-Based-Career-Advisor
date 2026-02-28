"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Trophy, Clock, BarChart3, Loader2, Zap, Brain, History } from "lucide-react";
import { useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { useProfile } from "@/contexts/ProfileContext";
import { getDomainLabel } from "@/utils/domainLabels";

export default function InterviewPage() {
  const { getToken } = useAuth();
  const { profile } = useProfile();
  const [userStats, setUserStats] = useState({
    interviewsCompleted: 0,
    averageScore: 0,
    totalPracticeHours: 0,
    nextGoal: 85,
  });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch interview history and stats
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = await getToken();
        if (!token) return;

        // Fetch interview history
        const historyResponse = await fetch("/api/interview/history", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (historyResponse.ok) {
          const historyData = await historyResponse.json();
          setHistory(historyData.sessions || []);
          
          // Calculate stats from history
          const completedSessions = historyData.sessions.filter(s => s.status === 'completed');
          const totalInterviews = completedSessions.length;
          const averageScore = totalInterviews > 0 
            ? Math.round(completedSessions.reduce((sum, s) => sum + (s.score || 0), 0) / totalInterviews)
            : 0;
          
          setUserStats({
            interviewsCompleted: totalInterviews,
            averageScore: averageScore,
            totalPracticeHours: Math.round(totalInterviews * 0.5), // Estimate 30 mins per interview
            nextGoal: 85,
          });
        }
      } catch (err) {
        console.error("Error fetching interview data:", err);
        setError("Failed to load interview data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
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

  if (!profile || !profile.onboarded) {
    return (
      <div className="text-center">
        <h1 className="text-6xl font-bold gradient-title mb-4">Interview Practice</h1>
        <p className="text-xl text-muted-foreground mb-8">
          Please complete onboarding to access personalized interview practice.
        </p>
        <Link href="/onboarding">
          <Button size="lg">Complete Onboarding</Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Page title and description */}
      <div className="mb-12 space-y-3 text-center">
        <h1 className="text-5xl md:text-6xl font-bold gradient-title text-center">Interview Practice</h1>
        <p className="text-lg text-muted-foreground text-center mx-auto">
          Prepare for your next opportunity with AI-powered mock interviews tailored to your {getDomainLabel(profile.domain)} expertise.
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
            <p className="text-xs text-muted-foreground">Total completed</p>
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
            <CardTitle className="text-sm font-medium">Domain Focus</CardTitle>
            <BarChart3 className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getDomainLabel(profile.domain)}</div>
            <p className="text-xs text-muted-foreground">{profile.role} level</p>
          </CardContent>
        </Card>
      </div>

      {/* Primary CTA */}
      <div className="bg-primary/5 border border-primary/20 rounded-lg p-8 mb-8">
        <h2 className="text-2xl font-bold mb-3">Ready to Practice?</h2>
        <p className="text-muted-foreground mb-6">
          Get personalized interview questions based on your {profile.experience} years of {getDomainLabel(profile.domain)} experience as a {profile.role}.
        </p>
        <div className="flex gap-4">
          <Link href="/interview/practice">
            <Button size="lg" className="px-8 py-6 text-base font-semibold">
              <Brain className="h-4 w-4 mr-2" />
              Start AI Interview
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

      {/* Interview History */}
      {history.length > 0 && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Recent Interview Sessions
            </CardTitle>
            <CardDescription>
              Your practice history and progress
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {history.slice(0, 5).map((session) => (
                <div key={session.session_id} className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">{getDomainLabel(session.domain)} • {session.role}</div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(session.date).toLocaleDateString()} • {session.question_count} questions
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {session.status === 'completed' ? (
                      <>
                        <Badge variant={session.score >= 80 ? "default" : session.score >= 60 ? "secondary" : "destructive"}>
                          {session.score}%
                        </Badge>
                        <Badge variant="outline">Completed</Badge>
                      </>
                    ) : (
                      <Badge variant="secondary">In Progress</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {history.length > 5 && (
              <div className="mt-4 text-center">
                <Button variant="outline" size="sm">
                  View All History ({history.length} sessions)
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-blue-500" />
              AI-Generated Questions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Questions tailored to your specific domain, role, and experience level. Mix of technical and behavioral scenarios.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              Instant Feedback
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Get detailed evaluation with strengths, improvement areas, and question-by-question feedback powered by AI.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-purple-500" />
              Progress Tracking
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Track your improvement over time with detailed history and performance analytics.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
