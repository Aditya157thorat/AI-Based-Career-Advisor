"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { getDomainLabel } from "@/utils/domainLabels";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Clock, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import QuizResult from "../_component/quiz-result";

export default function QuickTestPage() {
  const { getToken } = useAuth();
  const router = useRouter();
  const [testData, setTestData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(600); // 10 minutes
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [attemptId, setAttemptId] = useState(null);

  // Fetch user profile and generate test
  useEffect(() => {
    const generateQuickTest = async () => {
      try {
        const token = await getToken();
        if (!token) {
          // Redirect to sign-in instead of showing error
          router.push("/sign-in");
          return;
        }

        // First get user profile
        const profileResponse = await fetch("/api/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        let userProfile = {
          domain: "General",
          role: "Professional",
          experience: 3
        };

        if (profileResponse.ok) {
          const profileData = await profileResponse.json();
          userProfile = {
            domain: profileData.domain || "General",
            role: profileData.role || "Professional",
            experience: profileData.experience || 3
          };
        }

        // Generate quick test
        const generateResponse = await fetch("/api/quick/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({}), // Empty body - backend uses stored profile
        });

        if (generateResponse.ok) {
          const testData = await generateResponse.json();
          
          // Validate response structure
          if (!testData || typeof testData !== 'object') {
            throw new Error("Invalid response format: not an object");
          }
          
          if (!testData.questions || !Array.isArray(testData.questions)) {
            throw new Error("Invalid response format: missing or invalid questions array");
          }
          
          if (testData.questions.length === 0) {
            throw new Error("Invalid response format: empty questions array");
          }
          
          setTestData(testData);
          
          // Start the test session
          const startResponse = await fetch(`/api/quick/${testData.test_id}/start`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({}),
          });

          if (startResponse.ok) {
            const startData = await startResponse.json();
            setAttemptId(startData.attempt_id);
            setTimeRemaining(startData.remaining_time);
          } else {
            const errorText = await startResponse.text();
            throw new Error(`Failed to start test session (${startResponse.status}): ${errorText}`);
          }
        } else {
          const errorText = await generateResponse.text();
          throw new Error(`Failed to generate quick test (${generateResponse.status}): ${errorText}`);
        }
      } catch (err) {
        console.error("Error generating quick test:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    generateQuickTest();
  }, [getToken]);

  // Timer
  useEffect(() => {
    if (timeRemaining > 0 && !isSubmitted) {
      const timer = setTimeout(() => {
        setTimeRemaining(timeRemaining - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeRemaining === 0 && !isSubmitted) {
      handleSubmit();
    }
  }, [timeRemaining, isSubmitted]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerChange = (questionIndex, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionIndex]: answer
    }));
  };

  const handleSubmit = async () => {
    if (isSubmitted) return;

    try {
      const token = await getToken();
      if (!token || !testData || !attemptId) return;

      setIsSubmitted(true);

      const response = await fetch(`/api/quick/${testData.test_id}/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          attempt_id: attemptId,
          answers: answers
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setResult(result);
      } else {
        throw new Error("Failed to submit test");
      }
    } catch (err) {
      console.error("Error submitting test:", err);
      setError(err.message);
      setIsSubmitted(false); // Reset loading state on error
    }
  };

  const handleNext = () => {
    if (currentQuestion < testData.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Generating quick test...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-4">Test Error</h1>
        <p className="text-xl text-muted-foreground mb-8">{error}</p>
        <Link href="/interview">
          <Button variant="outline">Back to Interview</Button>
        </Link>
      </div>
    );
  }

  if (result) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/interview">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Interview
            </Button>
          </Link>
          <div>
            <h1 className="text-5xl font-bold gradient-title mb-2">Quick Test Complete!</h1>
            <p className="text-xl text-muted-foreground">
              {getDomainLabel(testData.domain)} • {testData.role} • Quick Assessment
            </p>
          </div>
        </div>
        <QuizResult result={result} />
      </div>
    );
  }

  if (!testData) {
    return (
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-4">Test Not Available</h1>
        <p className="text-xl text-muted-foreground mb-8">
          Quick test could not be generated.
        </p>
        <Link href="/interview">
          <Button variant="outline">Back to Interview</Button>
        </Link>
      </div>
    );
  }

  const question = testData.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / testData.questions.length) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/interview">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Interview
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">Quick Test</h1>
            <p className="text-muted-foreground">
              {getDomainLabel(testData.domain)} • {testData.role} • {testData.experience} years experience
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            <span className={`font-mono ${timeRemaining < 60 ? 'text-red-500' : ''}`}>
              {formatTime(timeRemaining)}
            </span>
          </div>
          <Badge variant="outline">
            Question {currentQuestion + 1} of {testData.questions.length}
          </Badge>
        </div>
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span>Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} />
      </div>

      {/* Question Card */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-xl mb-2">
                Question {currentQuestion + 1}
              </CardTitle>
              <CardDescription className="text-base">
                {question.question}
              </CardDescription>
            </div>
            <div className="flex gap-2 ml-4">
              <Badge variant="secondary">{question.difficulty}</Badge>
              <Badge variant="outline">{question.category}</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={answers[currentQuestion]?.toString() || ""}
            onValueChange={(value) => handleAnswerChange(currentQuestion, parseInt(value))}
            className="space-y-3"
          >
            {question.options.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                  <span className="font-medium mr-2">{String.fromCharCode(65 + index)}.</span>
                  {option}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentQuestion === 0}
        >
          Previous
        </Button>
        
        <div className="flex gap-2">
          {currentQuestion === testData.questions.length - 1 ? (
            <Button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700">
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Submit Test
            </Button>
          ) : (
            <Button onClick={handleNext}>
              Next
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
