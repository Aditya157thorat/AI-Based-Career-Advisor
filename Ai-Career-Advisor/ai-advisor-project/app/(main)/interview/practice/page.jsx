"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, ArrowRight, Loader2, CheckCircle2, Clock, Brain } from "lucide-react";
import Link from "next/link";
import { useProfile } from "@/contexts/ProfileContext";
import { getDomainLabel } from "@/utils/domainLabels";

export default function InterviewPage() {
  const { getToken } = useAuth();
  const router = useRouter();
  const { profile } = useProfile();
  
  const [sessionData, setSessionData] = useState(null);
  const [loading, setLoading] = useState(false); // Start with false
  const [error, setError] = useState(null);
  const [currentRound, setCurrentRound] = useState('hr'); // Track current round
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0); // Track question within round
  const [answers, setAnswers] = useState({}); // Store answers by round and question
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [results, setResults] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [debugMode, setDebugMode] = useState(false); // Debug mode

  // Interview rounds structure
  const interviewRounds = sessionData?.rounds || {
    hr: [],
    technical: [],
    scenario: []
  };

  // Get current question
  const getCurrentQuestion = () => {
    const roundQuestions = interviewRounds[currentRound] || [];
    return roundQuestions[currentQuestionIndex] || null;
  };

  // Calculate progress
  const calculateProgress = () => {
    const totalQuestions = Object.values(interviewRounds).reduce((sum, questions) => sum + questions.length, 0);
    const answeredQuestions = Object.keys(answers).length;
    return totalQuestions > 0 ? (answeredQuestions / totalQuestions) * 100 : 0;
  };

  // Navigation functions
  const nextQuestion = () => {
    const roundQuestions = interviewRounds[currentRound] || [];
    if (currentQuestionIndex < roundQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // Move to next round
      const rounds = ['hr', 'technical', 'scenario'];
      const currentRoundIndex = rounds.indexOf(currentRound);
      if (currentRoundIndex < rounds.length - 1) {
        setCurrentRound(rounds[currentRoundIndex + 1]);
        setCurrentQuestionIndex(0);
      }
    }
  };

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    } else {
      // Move to previous round
      const rounds = ['hr', 'technical', 'scenario'];
      const currentRoundIndex = rounds.indexOf(currentRound);
      if (currentRoundIndex > 0) {
        setCurrentRound(rounds[currentRoundIndex - 1]);
        const previousRoundQuestions = interviewRounds[rounds[currentRoundIndex - 1]] || [];
        setCurrentQuestionIndex(previousRoundQuestions.length - 1);
      }
    }
  };

  // Handle answer changes
  const handleAnswerChange = (value) => {
    const key = `${currentRound}_${currentQuestionIndex}`;
    setAnswers(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Debug logging
  useEffect(() => {
    console.log("🔍 Interview Practice Page State:", {
      loading,
      error,
      sessionData: !!sessionData,
      profile: !!profile,
      onboarded: profile?.onboarded
    });
  }, [loading, error, sessionData, profile]);

  // Function to generate interview questions
  const generateInterview = async () => {
    if (loading || isSubmitting) return; // Prevent multiple calls
    
    try {
      setLoading(true);
      setError(null);
      
      const token = await getToken();
      if (!token) {
        router.push("/sign-in");
        return;
      }

      if (!profile || !profile.onboarded) {
        setError("Please complete onboarding first");
        return;
      }

      console.log("🚀 Starting interview generation...");
      
      const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:5000";

      // Add timeout protection
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      const response = await fetch(`${BACKEND_URL}/api/interview/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          role: profile.role || "Software Developer",
          domain: profile.domain || "Technology",
          experience: profile.experience || "3"
        }),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId); // Clear timeout if request completes

      console.log("📡 API response status:", response.status);

      if (response.ok) {
        const data = await response.json();
        console.log("✅ API response data:", data);
        console.log("📝 Interview rounds received:", data.rounds);
        
        setSessionData(data);
        
        // Initialize answers object for all rounds
        const initialAnswers = {};
        Object.entries(data.rounds || {}).forEach(([roundName, questions]) => {
          questions.forEach((_, index) => {
            initialAnswers[`${roundName}_${index}`] = "";
          });
        });
        setAnswers(initialAnswers);
        
        // Reset to first round and question
        setCurrentRound('hr');
        setCurrentQuestionIndex(0);
        
        console.log("🎯 Interview session created successfully");
      } else {
        const errorData = await response.text();
        console.error("❌ API error:", errorData);
        throw new Error(`Failed to generate interview (${response.status}): ${errorData}`);
      }
    } catch (err) {
      console.error("❌ Error generating interview:", err);
      
      // Handle timeout specifically
      if (err.name === 'AbortError') {
        setError("Interview generation timed out. Please try again.");
      } else {
        setError(err.message || "Failed to generate interview");
      }
    } finally {
      setLoading(false);
      console.log("🏁 Loading state reset to false");
    }
  };

  // Fetch interview history
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = await getToken();
        if (!token) return;

        const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:5000";
        const response = await fetch(`${BACKEND_URL}/api/interview/history`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setHistory(data.sessions || []);
        }
      } catch (err) {
        console.error("Error fetching history:", err);
      }
    };

    fetchHistory();
  }, [getToken]);

  const handleSubmit = async () => {
    if (isSubmitting) return;

    try {
      const token = await getToken();
      if (!token || !sessionData) return;

      setIsSubmitting(true);

      // Convert answers to array format for submission
      const answersArray = [];
      Object.entries(answers).forEach(([key, value]) => {
        const [round, index] = key.split('_');
        answersArray.push({
          round,
          questionIndex: parseInt(index),
          answer: value
        });
      });

      const response = await fetch(`/api/interview/${sessionData.session_id}/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          answers: answersArray
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setResults(result);
      } else {
        throw new Error("Failed to submit interview");
      }
    } catch (err) {
      console.error("Error submitting interview:", err);
      setError("Failed to submit interview");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGenerateNew = () => {
    setSessionData(null);
    setResults(null);
    setAnswers({});
    setCurrentRound('hr');
    setCurrentQuestionIndex(0);
    setError(null);
  };

  if (loading && !sessionData) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Generating interview questions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-4">Interview Error</h1>
        <p className="text-xl text-muted-foreground mb-8">{error}</p>
        <Button onClick={generateInterview} disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Retrying...
            </>
          ) : (
            <>Try Again</>
          )}
        </Button>
      </div>
    );
  }

  if (results) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/interview">
            <Button variant="outline" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Interview
            </Button>
          </Link>
          <div>
            <h1 className="text-5xl font-bold gradient-title mb-2">Interview Complete!</h1>
            <p className="text-xl text-muted-foreground">
              {getDomainLabel(sessionData.domain)} • {sessionData.role} • Assessment Results
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              Your Score: {results.score}%
            </CardTitle>
            <CardDescription>
              Overall performance evaluation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold mb-2">Strengths</h3>
                <ul className="space-y-1">
                  {results.feedback?.strengths?.map((strength, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <div className="h-2 w-2 mt-2 rounded-full bg-green-500" />
                      <span>{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Areas for Improvement</h3>
                <ul className="space-y-1">
                  {results.feedback?.improvements?.map((improvement, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <div className="h-2 w-2 mt-2 rounded-full bg-yellow-500" />
                      <span>{improvement}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Question-by-Question Feedback</h3>
                <div className="space-y-3">
                  {results.feedback?.per_question_feedback?.map((feedback, index) => (
                    <Card key={index} className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-medium">Question {feedback.question_index}</span>
                        <Badge variant={feedback.score >= 80 ? "default" : feedback.score >= 60 ? "secondary" : "destructive"}>
                          {feedback.score}%
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{feedback.feedback}</p>
                      {feedback.suggestions && (
                        <p className="text-sm text-blue-600">💡 {feedback.suggestions}</p>
                      )}
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button onClick={handleGenerateNew}>
            Generate New Interview
          </Button>
          <Link href="/interview">
            <Button variant="outline">
              Back to Interview Hub
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!sessionData) {
    return (
      <div className="container mx-auto px-4 py-12 flex justify-center">
        <Card className="max-w-3xl w-full mx-auto rounded-xl border border-gray-700 shadow-md bg-slate-900/70">
          <CardContent className="p-10 md:p-14">
            <div className="text-center space-y-8">
              <Brain className="h-20 w-20 mx-auto text-primary" />
              <h2 className="text-4xl font-bold">Interview Practice</h2>
              <p className="text-lg text-muted-foreground">
                Generate personalized interview questions based on your profile and experience.
              </p>
              <p className="text-base text-gray-300 max-w-xl mx-auto">
                Practice makes confidence. Start your AI-powered mock interview and prepare for real opportunities.
              </p>
              <div className="flex justify-center">
                <Button
                  size="lg"
                  onClick={generateInterview}
                  disabled={loading}
                  className="px-8 py-4 text-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors duration-200 min-w-[280px]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                      Generating Interview Questions...
                    </>
                  ) : (
                    <>
                      <Brain className="mr-2 h-5 w-5" />
                      Generate Interview Questions
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuestion = getCurrentQuestion();
  const progress = calculateProgress();
  const currentRoundQuestions = interviewRounds[currentRound] || [];
  const questionNumber = currentQuestionIndex + 1;
  const totalRoundQuestions = currentRoundQuestions.length;
  const rounds = ['hr', 'technical', 'scenario'];
  const currentRoundIndex = rounds.indexOf(currentRound);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/interview">
          <Button variant="outline" size="sm" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Interview
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Mock Interview Simulator</h1>
          <p className="text-muted-foreground">
            {getDomainLabel(sessionData.domain)} • {sessionData.role} • {sessionData.experience} years experience
          </p>
        </div>
      </div>

      {/* Round Progress Indicator */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Badge variant={currentRound === 'hr' ? 'default' : 'secondary'} className="capitalize">
              Round 1: HR
            </Badge>
            <Badge variant={currentRound === 'technical' ? 'default' : 'secondary'} className="capitalize">
              Round 2: Technical
            </Badge>
            <Badge variant={currentRound === 'scenario' ? 'default' : 'secondary'} className="capitalize">
              Round 3: Scenario
            </Badge>
          </div>
          <span className="text-sm text-muted-foreground">
            {currentRound.toUpperCase()} • Question {questionNumber} of {totalRoundQuestions}
          </span>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-300" 
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {currentQuestion && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              {currentRound.charAt(0).toUpperCase() + currentRound.slice(1)} Question {questionNumber}
            </CardTitle>
            <CardDescription>
              Round {currentRoundIndex + 1} of 3 • {currentRound.charAt(0).toUpperCase() + currentRound.slice(1)} Interview
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <p className="font-medium text-lg">{currentQuestion}</p>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Your Answer:</label>
                <Textarea
                  placeholder="Type your answer here..."
                  value={answers[`${currentRound}_${currentQuestionIndex}`] || ""}
                  onChange={(e) => handleAnswerChange(e.target.value)}
                  className="min-h-[120px]"
                />
              </div>

              <div className="flex justify-between items-center pt-4">
                <Button
                  onClick={previousQuestion}
                  disabled={currentRound === 'hr' && currentQuestionIndex === 0}
                  variant="outline"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Previous
                </Button>

                <div className="text-sm text-muted-foreground">
                  Overall Progress: {Math.round(progress)}%
                </div>

                {currentRound === 'scenario' && currentQuestionIndex === totalRoundQuestions - 1 ? (
                  <Button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Complete Interview
                      </>
                    )}
                  </Button>
                ) : (
                  <Button onClick={nextQuestion}>
                    Next Question
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
