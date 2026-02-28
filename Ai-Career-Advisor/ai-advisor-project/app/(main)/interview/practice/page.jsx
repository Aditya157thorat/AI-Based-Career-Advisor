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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [results, setResults] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  // Check profile and generate interview
  useEffect(() => {
    const generateInterview = async () => {
      try {
        const token = await getToken();
        if (!token) {
          router.push("/sign-in");
          return;
        }

        if (!profile || !profile.onboarded) {
          setError("Please complete onboarding first");
          setLoading(false);
          return;
        }

        // Generate interview
        const response = await fetch("/api/interview/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setSessionData(data);
          
          // Initialize answers object
          const initialAnswers = {};
          data.questions.forEach((_, index) => {
            initialAnswers[index] = "";
          });
          setAnswers(initialAnswers);
        } else {
          const errorData = await response.text();
          throw new Error(`Failed to generate interview (${response.status}): ${errorData}`);
        }
      } catch (err) {
        console.error("Error generating interview:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    generateInterview();
  }, [getToken, profile, router]);

  // Fetch interview history
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = await getToken();
        if (!token) return;

        const response = await fetch("/api/interview/history", {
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

  const handleAnswerChange = (questionIndex, value) => {
    setAnswers(prev => ({
      ...prev,
      [questionIndex]: value
    }));
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    try {
      const token = await getToken();
      if (!token || !sessionData) return;

      setIsSubmitting(true);

      // Convert answers to array format
      const answersArray = sessionData.questions.map((_, index) => answers[index] || "");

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
        const errorData = await response.text();
        throw new Error(`Failed to submit interview (${response.status}): ${errorData}`);
      }
    } catch (err) {
      console.error("Error submitting interview:", err);
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNext = () => {
    if (currentQuestion < sessionData.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleGenerateNew = () => {
    window.location.reload();
  };

  if (loading) {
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
        <Button onClick={handleGenerateNew}>Try Again</Button>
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
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-4">Interview Preparation</h1>
        <p className="text-xl text-muted-foreground mb-8">Loading your personalized interview...</p>
      </div>
    );
  }

  const currentQ = sessionData.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / sessionData.questions.length) * 100;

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
          <h1 className="text-3xl font-bold">Practice Interview</h1>
          <p className="text-muted-foreground">
            {getDomainLabel(sessionData.domain)} • {sessionData.role} • {sessionData.experience} years experience
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">
            Question {currentQuestion + 1} of {sessionData.questions.length}
          </span>
          <Badge variant={currentQ.type === 'technical' ? 'default' : 'secondary'}>
            {currentQ.type}
          </Badge>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-300" 
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            Question {currentQuestion + 1}
          </CardTitle>
          <CardDescription>
            Difficulty: {currentQ.difficulty} • Type: {currentQ.type}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <p className="font-medium">{currentQ.question}</p>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Your Answer:</label>
              <Textarea
                placeholder="Type your answer here..."
                value={answers[currentQuestion] || ""}
                onChange={(e) => handleAnswerChange(currentQuestion, e.target.value)}
                className="min-h-[120px]"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between items-center">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentQuestion === 0}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Previous
        </Button>

        <div className="text-sm text-muted-foreground">
          {currentQuestion + 1} / {sessionData.questions.length}
        </div>

        {currentQuestion === sessionData.questions.length - 1 ? (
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
                Submit Interview
              </>
            )}
          </Button>
        ) : (
          <Button onClick={handleNext}>
            Next
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        )}
      </div>

      {/* Interview History Preview */}
      {history.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Interviews</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {history.slice(0, 3).map((session) => (
                <div key={session.session_id} className="flex justify-between items-center p-2 border rounded">
                  <div>
                    <span className="font-medium">{getDomainLabel(session.domain)}</span>
                    <span className="text-sm text-muted-foreground ml-2">
                      {new Date(session.date).toLocaleDateString()}
                    </span>
                  </div>
                  {session.score && (
                    <Badge variant={session.score >= 80 ? "default" : session.score >= 60 ? "secondary" : "destructive"}>
                      {session.score}%
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
