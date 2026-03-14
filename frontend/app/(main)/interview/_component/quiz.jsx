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
import QuizResult from "./quiz-result";
import { BarLoader } from "react-spinners";

export default function Quiz({ questions: propQuestions, mode = "mock-interview" }) {
  // ==================== STATE ====================
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [quizData, setQuizData] = useState(propQuestions || []);
  const [resultData, setResultData] = useState(null);
  const [savingResult, setSavingResult] = useState(false);
  const [remainingTime, setRemainingTime] = useState(900); // 15 minutes in seconds

  // ==================== MODE CONFIGURATION ====================
  const modeConfig = {
    "quick-practice": {
      allowBackward: true,
      strictProgression: false,
      label: "Quick Practice",
      description: "Practice freely with navigation controls",
      enableTimer: false
    },
    "role-practice": {
      allowBackward: true,
      strictProgression: false,
      label: "Role-Specific Practice",
      description: "Practice questions for your specific role",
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

  // ==================== EFFECTS ====================
  // Initialize answers array when quiz data is available
  useEffect(() => {
    if (quizData && quizData.length > 0) {
      setAnswers(new Array(quizData.length).fill(null));
    }
  }, [quizData]);

  // Timer effect - ONLY for Mock Interview mode
  useEffect(() => {
    let interval = null;
    
    if (mode === "mock-interview" && remainingTime > 0 && !resultData) {
      interval = setInterval(() => {
        setRemainingTime((prev) => {
          if (prev <= 1) {
            // Time expired - end the quiz
            finishQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [mode, remainingTime, resultData]);

  // Start timer when quiz begins in Mock Interview mode
  useEffect(() => {
    if (quizData.length > 0 && mode === "mock-interview" && !resultData) {
      setRemainingTime(900); // Reset to 15 minutes
    }
  }, [quizData, mode, resultData]);

  // ==================== HANDLERS ====================
  const handleAnswer = (answer) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answer;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < quizData.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setShowExplanation(false); // Reset explanation when moving to next question
    } else {
      finishQuiz();
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      setShowExplanation(false); // Reset explanation when moving back
    }
  };

  const toggleExplanation = () => {
    setShowExplanation(!showExplanation);
  };

  // ==================== CALCULATIONS ====================
  const calculateScore = () => {
    let correct = 0;
    answers.forEach((answer, index) => {
      if (answer === quizData[index].correctAnswer) {
        correct++;
      }
    });
    return (correct / quizData.length) * 100;
  };

  // Timer formatting for countdown display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Timer color based on remaining time
  const getTimerColor = () => {
    if (remainingTime <= 60) return "text-red-600 bg-red-50 border-red-200"; // Last minute
    if (remainingTime <= 300) return "text-orange-600 bg-orange-50 border-orange-200"; // Last 5 minutes
    return "text-green-600 bg-green-50 border-green-200"; // Normal
  };

  // ==================== QUIZ ACTIONS ====================
  const finishQuiz = async () => {
    const score = calculateScore();
    setSavingResult(true);
    
    try {
      // Simulate API delay for better UX
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Format result for QuizResult component
      const formattedResult = {
        quizScore: score,
        correctCount: Math.round((score / 100) * quizData.length),
        totalCount: quizData.length,
        questions: quizData.map((question, index) => ({
          question: question.question,
          userAnswer: answers[index],
          answer: question.correctAnswer,
          isCorrect: answers[index] === question.correctAnswer,
          explanation: question.explanation || "This question tests your understanding of key concepts."
        })),
        improvementTip: score >= 80 
          ? "Great job! You have a strong understanding of the concepts." 
          : score >= 60 
          ? "Good effort! Review the questions you missed to strengthen your knowledge."
          : "Keep practicing! Focus on the fundamental concepts and try again."
      };
      
      setResultData(formattedResult);
      toast.success("Quiz completed!");
    } catch (error) {
      toast.error("Failed to complete quiz");
    } finally {
      setSavingResult(false);
    }
  };

  const startNewQuiz = () => {
    setCurrentQuestion(0);
    setAnswers([]);
    setShowExplanation(false);
    setResultData(null);
  };

  // ==================== RENDER STATES ====================

  // Results state: show completed quiz results
  if (resultData) {
    return (
      <div className="px-2">
        <QuizResult result={resultData} onStartNew={startNewQuiz} />
      </div>
    );
  }

  // Initial state: prompt to start quiz
  if (!quizData || quizData.length === 0) {
    return (
      <Card className="mx-2">
        <CardHeader>
          <CardTitle>No questions available</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Quiz questions are not available at the moment. Please try again later.
          </p>
        </CardContent>
      </Card>
    );
  }

  // ==================== ACTIVE QUIZ RENDER ====================
  const question = quizData[currentQuestion];
  const isAnswered = answers[currentQuestion] !== null;
  const isLastQuestion = currentQuestion === quizData.length - 1;
  const isFirstQuestion = currentQuestion === 0;
  const canGoBack = currentMode.allowBackward && !isFirstQuestion;

  return (
    <div className="relative">
      {/* Timer - ONLY for Mock Interview mode */}
      {mode === "mock-interview" && (
        <div className="flex justify-end mb-4">
          <div className="bg-black text-red-400 px-4 py-2 rounded-md border border-red-600 shadow-lg">
            <span className="font-mono font-semibold">⏱ Time left: {formatTime(remainingTime)}</span>
          </div>
        </div>
      )}
      
      <Card className="mx-2">
      {/* Question Header with Mode and Timer */}
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <CardTitle className="flex items-center gap-2">
              Question {currentQuestion + 1} of {quizData.length}
              <span className="text-sm font-normal text-muted-foreground bg-secondary/50 px-2 py-1 rounded">
                {currentMode.label}
              </span>
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {currentMode.description}
            </p>
          </div>
          <div className="flex items-center gap-4">
            {/* Progress */}
            <span className="text-sm text-muted-foreground">
              {Math.round((currentQuestion + 1) / quizData.length * 100)}%
            </span>
          </div>
        </div>
      </CardHeader>

      {/* Question and Options */}
      <CardContent className="space-y-6">
        <p className="text-lg font-medium leading-relaxed">{question.question}</p>

        {/* Answer Options */}
        <RadioGroup
          onValueChange={handleAnswer}
          value={answers[currentQuestion] || ""}
          className="space-y-3"
        >
          {question.options.map((option, index) => (
            <div
              key={index}
              className="flex items-center space-x-3 p-3 rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer"
            >
              <RadioGroupItem value={option} id={`option-${index}`} />
              <Label htmlFor={`option-${index}`} className="cursor-pointer flex-1">
                {option}
              </Label>
            </div>
          ))}
        </RadioGroup>

        {/* Explanation (shown after answering) */}
        {showExplanation && (
          <div className="p-4 bg-secondary/50 border border-secondary rounded-lg space-y-2">
            <p className="font-semibold text-foreground">Explanation</p>
            <p className="text-sm text-muted-foreground">
              {question.explanation || "This question tests your understanding of key concepts."}
            </p>
          </div>
        )}
      </CardContent>

      {/* Actions - Fixed Layout */}
      <CardFooter className="flex justify-between gap-3 pt-6 border-t">
        {/* Left Section - Always rendered */}
        <div className="flex gap-3">
          {/* Previous Button - Always present, disabled when not allowed */}
          <Button
            onClick={handlePrevious}
            variant="outline"
            disabled={!canGoBack}
            className="px-6"
            aria-label="Go to previous question"
          >
            ← Previous
          </Button>
          
          {/* Show Explanation Button - Always present */}
          <Button
            onClick={toggleExplanation}
            variant="outline"
            disabled={!isAnswered}
            aria-label={showExplanation ? "Hide explanation" : "Show explanation"}
          >
            {showExplanation ? "Hide Explanation" : "Show Explanation"}
          </Button>
        </div>

        {/* Right Section - Next/Finish Button */}
        <Button
          onClick={handleNext}
          disabled={currentMode.strictProgression && !isAnswered || savingResult}
          className="px-6"
          aria-label={isLastQuestion ? "Finish quiz" : "Go to next question"}
        >
          {savingResult ? (
            <BarLoader width={80} height={4} color="white" />
          ) : isLastQuestion ? (
            "Finish Quiz"
          ) : (
            "Next Question"
          )}
        </Button>
      </CardFooter>
    </Card>
    </div>
  );
}
