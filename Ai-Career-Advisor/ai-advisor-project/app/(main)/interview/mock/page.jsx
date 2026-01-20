"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlayCircle, AlertCircle, Clock, ArrowRight, Users, Zap, Briefcase, Loader2 } from "lucide-react";
import { useAuth } from "@clerk/nextjs";
import Quiz from "../_component/quiz-enhanced";

const MockInterviewPage = () => {
  const searchParams = useSearchParams();
  const testId = searchParams.get("testId");
  const { getToken } = useAuth();
  
  const [showQuiz, setShowQuiz] = useState(false);
  const [selectedMode, setSelectedMode] = useState("mock-interview");
  const [testData, setTestData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attemptId, setAttemptId] = useState(null);

  // Fetch test data when testId is provided
  useEffect(() => {
    if (!testId) {
      setLoading(false);
      return;
    }

    const fetchTestData = async () => {
      try {
        const token = await getToken();
        if (!token) {
          throw new Error("No authentication token available");
        }

        console.log("Starting test session for testId:", testId);
        const response = await fetch(`http://localhost:5000/api/tests/${testId}/start`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          }
        });

        console.log("Response status:", response.status);
        console.log("Response headers:", response.headers);

        if (!response.ok) {
          const errorText = await response.text();
          console.error("Error response:", errorText);
          throw new Error(`Failed to start test session: ${response.status} ${errorText}`);
        }

        const data = await response.json();
        console.log("Test session started:", data);
        
        setTestData({
          title: data.title,
          time_limit: data.time_limit,
          total_questions: data.total_questions,
          questions: data.questions
        });
        setAttemptId(data.attempt_id);
        
        // Auto-start quiz when data is loaded
        setShowQuiz(true);
      } catch (err) {
        console.error("Error starting test:", err);
        setError("Failed to start test session");
      } finally {
        setLoading(false);
      }
    };

    fetchTestData();
  }, [testId, getToken]);

  // Mode configurations (simplified for real tests)
  const practiceModes = [
    {
      id: "mock-interview",
      title: "Mock Interview",
      description: "Full-length simulated interview with linear progression",
      icon: Briefcase,
      questions: testData?.total_questions || 0,
      duration: `${testData?.time_limit || 30} min`,
      difficulty: "Intermediate",
      features: ["Timed session", "Detailed feedback", "Interview simulation"]
    },
    {
      id: "quick-practice",
      title: "Quick Practice",
      description: "Rapid-fire practice with free navigation",
      icon: Zap,
      questions: testData?.total_questions || 0,
      duration: `${Math.ceil((testData?.time_limit || 30) * 0.6)} min`,
      difficulty: "All Levels",
      features: ["Free navigation", "Change answers", "Instant feedback"]
    }
  ];

  const selectedModeConfig = practiceModes.find(mode => mode.id === selectedMode);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading test session...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-4">Test Error</h1>
        <p className="text-xl text-muted-foreground mb-8">{error}</p>
        <Button onClick={() => window.location.href = "/interview"}>Back to Tests</Button>
      </div>
    );
  }

  if (!testId) {
    return (
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-4">No Test Selected</h1>
        <p className="text-xl text-muted-foreground mb-8">Please select a test from the interview page.</p>
        <Button onClick={() => window.location.href = "/interview"}>Browse Tests</Button>
      </div>
    );
  }

  if (showQuiz && testData) {
    return (
      <div className="space-y-8">
        {/* Interview Header */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-5xl md:text-6xl font-bold mb-2">{testData.title}</h1>
              <p className="text-lg text-muted-foreground">
                {selectedModeConfig.difficulty} Level • {selectedModeConfig.duration}
              </p>
            </div>
            <Badge variant="outline" className="h-fit">
              {selectedModeConfig.title}
            </Badge>
          </div>
        </div>

        {/* Quiz Component with real data */}
        <Quiz 
          questions={testData.questions} 
          mode={selectedMode} 
          attemptId={attemptId}
          testId={testId}
          timeLimit={testData.time_limit}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Interview Header with Role Info */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-5xl md:text-6xl font-bold mb-2">{testData?.title || "Mock Test"}</h1>
            <p className="text-lg text-muted-foreground">
              {selectedModeConfig.difficulty} Level • Choose your practice mode
            </p>
          </div>
        </div>
      </div>

      {/* Practice Mode Selection */}
      <Card className="border-2 border-primary/20">
        <CardHeader className="text-center pb-8">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <PlayCircle className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl md:text-3xl">Choose Your Practice Mode</CardTitle>
          <CardDescription className="text-lg">
            Select the type of practice that best fits your needs
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Practice Mode Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {practiceModes.map((mode) => {
              const Icon = mode.icon;
              const isSelected = selectedMode === mode.id;
              
              return (
                <Card 
                  key={mode.id}
                  className={`cursor-pointer transition-all hover:border-primary/50 ${
                    isSelected ? 'border-primary bg-primary/5' : 'border-border'
                  }`}
                  onClick={() => setSelectedMode(mode.id)}
                >
                  <CardHeader className="text-center pb-4">
                    <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{mode.title}</CardTitle>
                    <CardDescription>{mode.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Questions:</span>
                      <span className="font-medium">{mode.questions}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Duration:</span>
                      <span className="font-medium">{mode.duration}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Level:</span>
                      <span className="font-medium">{mode.difficulty}</span>
                    </div>
                    <div className="pt-2 border-t">
                      <div className="flex flex-wrap gap-1">
                        {mode.features.map((feature, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Selected Mode Instructions */}
          <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-4">
            <h3 className="font-semibold text-foreground mb-2">
              {selectedModeConfig.title} - What to expect:
            </h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              {selectedModeConfig.id === "mock-interview" && (
                <>
                  <li>• Linear interview progression - no going back to previous questions</li>
                  <li>• Must answer each question before proceeding</li>
                  <li>• Simulates real interview experience</li>
                  <li>• Comprehensive performance feedback</li>
                </>
              )}
              {selectedModeConfig.id === "quick-practice" && (
                <>
                  <li>• Free navigation - go back and change answers anytime</li>
                  <li>• Practice at your own pace</li>
                  <li>• Immediate explanations available</li>
                  <li>• Focus on learning and improvement</li>
                </>
              )}
            </ul>
          </div>

          {/* Start Button */}
          <div className="flex justify-center pt-4">
            <Button 
              size="lg" 
              onClick={() => setShowQuiz(true)}
              className="px-8 py-6 text-base font-semibold gap-2"
            >
              Start {selectedModeConfig.title}
              <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Info Banner */}
      <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-4 flex gap-3">
        <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-muted-foreground">
          This is a practice interview. Take your time and choose the best answer for each question.
        </div>
      </div>
    </div>
  );
};

export default MockInterviewPage;
