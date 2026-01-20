"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, ArrowLeft, Loader2 } from "lucide-react";
import { useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";

// Helper function to format test display
const formatTestDisplay = (test) => {
  // Extract role from title (e.g., "Frontend Mock Interview" -> "Frontend")
  const roleMatch = test.title.match(/^(Frontend|Backend)/i);
  const role = roleMatch ? roleMatch[1] : "General";
  
  // Determine practice mode based on category or title
  let practiceMode = "Mock Interview"; // default
  if (test.category?.toLowerCase().includes("quick") || test.title?.toLowerCase().includes("quick")) {
    practiceMode = "Quick Quiz";
  } else if (test.category?.toLowerCase().includes("role") || test.title?.toLowerCase().includes("role")) {
    practiceMode = "Role-Specific Quiz";
  }
  
  // Format display title
  const displayTitle = `${practiceMode} · ${role}`;
  
  return {
    ...test,
    displayTitle,
    practiceMode,
    role
  };
};

export default function TestSelectionPage() {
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading available tests...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-4">Test Selection Error</h1>
        <p className="text-xl text-muted-foreground mb-8">{error}</p>
        <div className="space-x-4">
          <Button onClick={() => window.location.reload()}>Retry</Button>
          <Link href="/interview">
            <Button variant="outline">Back to Interview</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (tests.length === 0) {
    return (
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-4">No Tests Available</h1>
        <p className="text-xl text-muted-foreground mb-8">
          No mock tests are available at the moment. Please check back later.
        </p>
        <Link href="/interview">
          <Button variant="outline">Back to Interview</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/interview">
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Interview
          </Button>
        </Link>
        <div>
          <h1 className="text-5xl font-bold gradient-title mb-2">Select a Test</h1>
          <p className="text-xl text-muted-foreground">
            Choose from our available mock tests to start practicing
          </p>
        </div>
      </div>

      {/* Test Selection Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tests.map((test) => {
          const formattedTest = formatTestDisplay(test);
          return (
            <Card key={test.id} className="flex flex-col hover:shadow-lg transition-shadow cursor-pointer group">
              <CardHeader>
                <CardTitle className="group-hover:text-primary transition-colors">
                  {formattedTest.displayTitle}
                </CardTitle>
                <CardDescription>{formattedTest.practiceMode}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-4">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{test.total_questions} Questions</Badge>
                  <Badge variant="secondary">{formattedTest.role}</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{test.time} minutes</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Max Score:</span>
                  <span className="font-medium">{test.total_marks} points</span>
                </div>
                <div className="pt-4">
                  <Link href={`/interview/mock?testId=${test.id}`} className="w-full">
                    <Button className="w-full group-hover:bg-primary/90 transition-colors">
                      Begin Practice
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Info Banner */}
      <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-4 flex gap-3">
        <Clock className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-muted-foreground">
          Each test is timed and designed to simulate real interview conditions. Make sure you have enough time to complete the test without interruptions.
        </div>
      </div>
    </div>
  );
}
