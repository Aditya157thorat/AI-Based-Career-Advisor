"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  BriefcaseIcon,
  LineChart,
  TrendingUp,
  TrendingDown,
  Brain,
  Trophy,
  Target,
  Clock,
  Loader2,
  FileText,
  PenTool,
  Video,
  Lightbulb,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { useProfile } from "@/contexts/ProfileContext";
import { getDomainLabel } from "@/utils/domainLabels";
import { useRouter, usePathname } from "next/navigation";

const DashboardView = () => {
  const { getToken, userId } = useAuth();
  const { profile } = useProfile();
  const router = useRouter();
  const pathname = usePathname();
  const [dashboardStats, setDashboardStats] = useState(null);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [insightsLoading, setInsightsLoading] = useState(false);

  // Handle hash scrolling for #tools
  useEffect(() => {
    if (pathname === "/dashboard" && window.location.hash === "#tools") {
      // Wait a bit for the dashboard to render
      setTimeout(() => {
        const toolsSection = document.getElementById("tools");
        if (toolsSection) {
          toolsSection.scrollIntoView({ behavior: "smooth" });
        }
      }, 500);
    }
  }, [pathname]);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      console.log("[Dashboard] Starting dashboard stats fetch");
      try {
        const token = await getToken();
        if (!token) {
          console.log("[Dashboard] No token available");
          setLoading(false);
          return;
        }

        const response = await fetch("http://localhost:5000/api/dashboard/stats", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setDashboardStats(data);
          console.log("[Dashboard] Stats loaded:", data);
        } else {
          console.warn("[Dashboard] Failed to fetch stats:", response.status);
          // Set default stats if endpoint not available
          setDashboardStats(null);
        }
      } catch (error) {
        console.warn("[Dashboard] Error fetching stats (using fallback):", error.message);
        // Don't throw error, just use fallback/empty state
        setDashboardStats(null);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchDashboardStats();
    }
  }, [userId, getToken]);

  // Fetch insights based on user profile
  useEffect(() => {
    const fetchInsights = async () => {
      if (!profile || !profile.onboarded) {
        setInsights(null);
        return;
      }

      setInsightsLoading(true);
      try {
        const token = await getToken();
        if (!token) return;

        const response = await fetch("/api/dashboard/insights", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            domain: profile.domain,
            role: profile.role,
            experience: profile.experience,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          setInsights(data);
        } else {
          console.warn("Failed to fetch insights:", response.status);
        }
      } catch (error) {
        console.warn("Error fetching insights:", error.message);
      } finally {
        setInsightsLoading(false);
      }
    };

    fetchInsights();
  }, [profile, getToken]);

  // Transform salary data for the chart (display in thousands)
  const salaryData = insights?.salary_ranges?.map((range) => ({
    name: range.role,
    min: range.min / 1000,
    max: range.max / 1000,
    median: range.median / 1000,
  })) || [];

  const getDemandLevelColor = (level) => {
    switch ((level || "").toLowerCase()) {
      case "high":
        return "bg-green-500";
      case "medium":
        return "bg-yellow-500";
      case "low":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getMarketOutlookInfo = (outlook) => {
    switch ((outlook || "").toLowerCase()) {
      case "positive":
        return { icon: TrendingUp, color: "text-green-500" };
      case "neutral":
        return { icon: LineChart, color: "text-yellow-500" };
      case "negative":
        return { icon: TrendingDown, color: "text-red-500" };
      default:
        return { icon: LineChart, color: "text-gray-500" };
    }
  };

  const { icon: OutlookIcon, color: outlookColor } =
    getMarketOutlookInfo(insights?.market_outlook);

  // Format dates using date-fns for nicer UI
  const lastUpdatedDate = insights?.last_updated ? format(new Date(insights.last_updated), "dd/MM/yyyy") : "Never";
  const nextUpdateDistance = insights?.next_update ? formatDistanceToNow(new Date(insights.next_update), {
    addSuffix: true,
  }) : "Unknown";

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Show onboarding prompt if profile not complete
  console.log("[Dashboard] Profile check:", { 
    hasProfile: !!profile, 
    onboarded: profile?.onboarded, 
    profileData: profile 
  });
  
  if (!profile || !profile.onboarded) {
    console.log("[Dashboard] Showing onboarding prompt - profile not complete");
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Complete Your Profile</h1>
          <p className="text-muted-foreground mb-8">
            Please complete onboarding to get personalized career insights.
          </p>
          <a href="/onboarding">
            <Button>Complete Onboarding</Button>
          </a>
        </div>
      </div>
    );
  }

  console.log("[Dashboard] Profile complete, showing dashboard");

  if (insightsLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Generating insights...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Overview */}
      {profile && profile.onboarded && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Domain</CardTitle>
              <BriefcaseIcon className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{getDomainLabel(profile.domain) || 'Not Set'}</div>
              <p className="text-xs text-muted-foreground">Career domain</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Role</CardTitle>
              <Target className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{profile.role || 'Not Set'}</div>
              <p className="text-xs text-muted-foreground">Target role</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Experience</CardTitle>
              <Clock className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{profile.experience || '0'} years</div>
              <p className="text-xs text-muted-foreground">Years of experience</p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="flex justify-between items-center">
        <Badge variant="outline">Last updated: {lastUpdatedDate}</Badge>
      </div>

      {/* User Performance Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tests Taken</CardTitle>
            <Trophy className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {dashboardStats?.total_tests_taken || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {dashboardStats?.total_tests_taken === 0 
                ? "No tests completed yet" 
                : "Total completed tests"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <Target className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {dashboardStats?.average_score?.toFixed(1) || 0}%
            </div>
            <Progress value={dashboardStats?.average_score || 0} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Highest Score</CardTitle>
            <TrendingUp className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {dashboardStats?.highest_score?.toFixed(1) || 0}%
            </div>
            <p className="text-xs text-muted-foreground">Best performance</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recent Score</CardTitle>
            <Clock className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {dashboardStats?.most_recent_score !== null 
                ? `${dashboardStats.most_recent_score.toFixed(1)}%`
                : "N/A"}
            </div>
            <p className="text-xs text-muted-foreground">
              {dashboardStats?.most_recent_date
                ? formatDistanceToNow(new Date(dashboardStats.most_recent_date), { addSuffix: true })
                : "No recent tests"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Market Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Market Outlook</CardTitle>
            <OutlookIcon className={`h-4 w-4 ${outlookColor}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{insights?.market_outlook || 'Unknown'}</div>
            <p className="text-xs text-muted-foreground">
              Next update {nextUpdateDistance}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Industry Growth</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {insights?.industry_growth?.toFixed(1) || 0}%
            </div>
            <Progress value={insights?.industry_growth || 0} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Demand Level</CardTitle>
            <BriefcaseIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{insights?.demand_level || 'Unknown'}</div>
            <div
              className={`h-2 w-full rounded-full mt-2 ${getDemandLevelColor(
                insights?.demand_level
              )}`}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Skills</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1">
              {insights?.top_skills?.map((skill) => (
                <Badge key={skill} variant="secondary">
                  {skill}
                </Badge>
              )) || <span className="text-muted-foreground">No skills data</span>}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Salary Ranges Chart */}
      <Card className="col-span-4">
        <CardHeader>
          <CardTitle>Salary Ranges by Role</CardTitle>
          <CardDescription>
            Displaying minimum, median, and maximum salaries (in thousands)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salaryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-background border rounded-lg p-2 shadow-md">
                          <p className="font-medium">{label}</p>
                          {payload.map((item) => (
                            <p key={item.name} className="text-sm">
                              {item.name}: ${item.value}K
                            </p>
                          ))}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="min" fill="#94a3b8" name="Min Salary (K)" />
                <Bar dataKey="median" fill="#64748b" name="Median Salary (K)" />
                <Bar dataKey="max" fill="#475569" name="Max Salary (K)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Industry Trends */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Key Industry Trends</CardTitle>
            <CardDescription>Current trends shaping the industry</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {insights?.industry_trends?.map((trend, index) => (
                <li key={index} className="flex items-start space-x-2">
                  <div className="h-2 w-2 mt-2 rounded-full bg-primary" />
                  <span>{trend}</span>
                </li>
              )) || <li className="text-muted-foreground">No trends data available</li>}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recommended Skills</CardTitle>
            <CardDescription>Skills to consider developing</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {insights?.recommended_skills?.map((skill) => (
                <Badge key={skill} variant="outline">
                  {skill}
                </Badge>
              )) || <span className="text-muted-foreground">No recommendations available</span>}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Career Tools Section */}
      <section id="tools" className="scroll-mt-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2">Career Tools</h2>
          <p className="text-muted-foreground">Essential tools to advance your career journey</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Resume Builder Card */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Resume Builder</CardTitle>
                  <CardDescription>Create professional resumes</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Build and customize your resume with AI-powered suggestions and professional templates.
              </p>
              <Button asChild className="w-full">
                <a href="/resume">Build Resume</a>
              </Button>
            </CardContent>
          </Card>

          {/* Cover Letter Generator Card */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <PenTool className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Cover Letter Generator</CardTitle>
                  <CardDescription>Generate tailored cover letters</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Create personalized cover letters that match your target job and industry requirements.
              </p>
              <Button asChild className="w-full">
                <a href="/cover-letter">Generate Letter</a>
              </Button>
            </CardContent>
          </Card>

          {/* Mock Interview Practice Card */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Video className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Mock Interview Practice</CardTitle>
                  <CardDescription>Practice interview skills</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Prepare for interviews with AI-powered mock sessions and personalized feedback.
              </p>
              <Button asChild className="w-full">
                <a href="/interview">Start Practice</a>
              </Button>
            </CardContent>
          </Card>

          {/* Career Insights Card */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Lightbulb className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Career Insights</CardTitle>
                  <CardDescription>Explore career opportunities</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Discover career paths, salary insights, and market trends in your industry.
              </p>
              <Button asChild className="w-full">
                <a href="/career-explorer">Explore Careers</a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
};

export default DashboardView;