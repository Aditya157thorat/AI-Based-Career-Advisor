"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@clerk/nextjs";
import QuizResult from "./quiz-result";
import { BarLoader } from "react-spinners";

export default function Quiz({ questions: propQuestions, mode = "mock-interview", attemptId, testId, timeLimit }) {
  const { getToken } = useAuth();
  
  // ==================== STATE ====================
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [quizData, setQuizData] = useState(propQuestions || []);
  const [resultData, setResultData] = useState(null);
  const [savingResult, setSavingResult] = useState(false);
  const [remainingTime, setRemainingTime] = useState((timeLimit || 30) * 60); // Convert minutes to seconds
  const [loading, setLoading] = useState(false);

  // ==================== MODE CONFIGURATION ====================
  const modeConfig = {
    "quick-practice": {
      allowBackward: true,
      strictProgression: false,
      label: "Quick Practice",
      description: "Practice freely with navigation controls",
      enableTimer: false
    },
    "mock-interview": {
      allowBackward: false,
      strictProgression: true,
      label: "Mock Interview",
      description: "Simulated interview experience",
      enableTimer: true
    }
  };

  const currentMode = modeConfig[mode] || modeConfig["mock-interview"];

  // ==================== TIMER EFFECT ====================
  useEffect(() => {
    if (!currentMode.enableTimer || resultData) return;

    const timer = setInterval(() => {
      setRemainingTime((prev) => {
        if (prev <= 1) {
          handleSubmit(); // Auto-submit when time expires
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentMode.enableTimer, resultData]);

  // ==================== HANDLERS ====================
  const handleAnswerSelect = (questionIndex, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionIndex]: answer
    }));
  };

  const handleNext = () => {
    if (currentMode.strictProgression) {
      // Mock interview mode - linear progression
      if (currentQuestion < quizData.length - 1) {
        setCurrentQuestion(prev => prev + 1);
        setShowExplanation(false);
      }
    } else {
      // Quick practice mode - free navigation
      if (currentQuestion < quizData.length - 1) {
        setCurrentQuestion(prev => prev + 1);
        setShowExplanation(false);
      }
    }
  };

  const handlePrevious = () => {
    if (currentMode.allowBackward && currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
      setShowExplanation(false);
    }
  };

  const handleSubmit = async () => {
    if (savingResult) return;

    setSavingResult(true);
    setLoading(true);

    try {
      const token = await getToken();
      
      const response = await fetch(`http://localhost:5000/api/tests/${testId}/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          attempt_id: attemptId,
          answers: answers
        })
      });

      if (!response.ok) {
        throw new Error("Failed to submit test");
      }

      const result = await response.json();
      setResultData(result);
      
      toast.success("Test submitted successfully!");
    } catch (error) {
      console.error("Error submitting test:", error);
      toast.error("Failed to submit test. Please try again.");
    } finally {
      setSavingResult(false);
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // ==================== RENDER RESULT ====================
  if (resultData) {
    return (
      <QuizResult 
        result={resultData} 
        questions={quizData}
        userAnswers={answers}
        timeTaken={resultData.time_taken}
      />
    );
  }

  // ==================== RENDER QUIZ ====================
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <BarLoader className="mx-auto mb-4" />
          <p className="text-muted-foreground">Submitting your answers...</p>
        </div>
      </div>
    );
  }

  if (!quizData || quizData.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No questions available.</p>
      </div>
    );
  }

  const currentQ = quizData[currentQuestion];
  const progress = ((currentQuestion + 1) / quizData.length) * 100;

  return (
    <div className="space-y-6">
      {/* Header with Timer */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">
                Question {currentQuestion + 1} of {quizData.length}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {currentMode.label} • {currentMode.description}
              </p>
            </div>
            {currentMode.enableTimer && (
              <div className={`text-right ${remainingTime < 300 ? 'text-red-600' : ''}`}>
                <div className="text-2xl font-bold">{formatTime(remainingTime)}</div>
                <p className="text-xs text-muted-foreground">Time Remaining</p>
              </div>
            )}
          </div>
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </CardHeader>
      </Card>

      {/* Question Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{currentQ.question}</CardTitle>
          {currentQ.difficulty && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Difficulty:</span>
              <span className={`text-sm font-medium ${
                currentQ.difficulty === 'easy' ? 'text-green-600' :
                currentQ.difficulty === 'medium' ? 'text-yellow-600' :
                'text-red-600'
              }`}>
                {currentQ.difficulty.charAt(0).toUpperCase() + currentQ.difficulty.slice(1)}
              </span>
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Answer Input */}
          <div className="space-y-4">
            <Label className="text-base font-medium">Your Answer:</Label>
            <Textarea
              placeholder="Type your answer here..."
              value={answers[currentQuestion] || ''}
              onChange={(e) => handleAnswerSelect(currentQuestion, e.target.value)}
              className="min-h-[120px]"
            />
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-4">
            <div>
              {currentMode.allowBackward && currentQuestion > 0 && (
                <Button variant="outline" onClick={handlePrevious}>
                  Previous
                </Button>
              )}
            </div>
            
            <div className="flex gap-2">
              {currentQuestion < quizData.length - 1 ? (
                <Button 
                  onClick={handleNext}
                  disabled={currentMode.strictProgression && !answers[currentQuestion]?.trim()}
                >
                  {currentMode.strictProgression ? 'Next Question' : 'Next'}
                </Button>
              ) : (
                <Button 
                  onClick={handleSubmit}
                  disabled={savingResult || (currentMode.strictProgression && !answers[currentQuestion]?.trim())}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {savingResult ? 'Submitting...' : 'Submit Test'}
                </Button>
              )}
            </div>
          </div>

          {/* Question Navigation (for quick practice mode) */}
          {!currentMode.strictProgression && (
            <div className="border-t pt-4">
              <p className="text-sm text-muted-foreground mb-2">Quick Navigation:</p>
              <div className="flex flex-wrap gap-2">
                {quizData.map((_, index) => (
                  <Button
                    key={index}
                    variant={index === currentQuestion ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentQuestion(index)}
                    className="w-10 h-10 p-0"
                  >
                    {index + 1}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
