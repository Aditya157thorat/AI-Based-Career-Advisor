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
import { generateQuiz, saveQuizResult } from "@/actions/interview";
import QuizResult from "./quiz-result";
import useFetch from "@/hooks/use-fetch";
import { BarLoader } from "react-spinners";

export default function Quiz() {
  // ==================== STATE ====================
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [showExplanation, setShowExplanation] = useState(false);

  // ==================== FETCHES ====================
  const {
    loading: generatingQuiz,
    fn: generateQuizFn,
    data: quizData,
  } = useFetch(generateQuiz);

  const {
    loading: savingResult,
    fn: saveQuizResultFn,
    data: resultData,
    setData: setResultData,
  } = useFetch(saveQuizResult);

  // ==================== EFFECTS ====================
  // Initialize answers array when quiz is loaded
  useEffect(() => {
    if (quizData) {
      setAnswers(new Array(quizData.length).fill(null));
    }
  }, [quizData]);

  // ==================== HANDLERS ====================
  const handleAnswer = (answer) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answer;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < quizData.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setShowExplanation(false);
    } else {
      finishQuiz();
    }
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

  // ==================== QUIZ ACTIONS ====================
  const finishQuiz = async () => {
    const score = calculateScore();
    try {
      await saveQuizResultFn(quizData, answers, score);
      toast.success("Quiz completed!");
    } catch (error) {
      toast.error(error.message || "Failed to save quiz results");
    }
  };

  const startNewQuiz = () => {
    setCurrentQuestion(0);
    setAnswers([]);
    setShowExplanation(false);
    generateQuizFn();
    setResultData(null);
  };

  // ==================== RENDER STATES ====================

  // Loading state: showing quiz generation progress
  if (generatingQuiz) {
    return <BarLoader className="mt-4" width={"100%"} color="gray" />;
  }

  // Results state: show completed quiz results
  if (resultData) {
    return (
      <div className="px-2">
        <QuizResult result={resultData} onStartNew={startNewQuiz} />
      </div>
    );
  }

  // Initial state: prompt to start quiz
  if (!quizData) {
    return (
      <Card className="mx-2">
        <CardHeader>
          <CardTitle>Ready to test your knowledge?</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            This quiz contains 10 questions specific to your industry and
            skills. Take your time and choose the best answer for each question.
          </p>
        </CardContent>
        <CardFooter>
          <Button onClick={generateQuizFn} className="w-full">
            Start Quiz
          </Button>
        </CardFooter>
      </Card>
    );
  }

  // ==================== ACTIVE QUIZ RENDER ====================
  const question = quizData[currentQuestion];
  const isAnswered = answers[currentQuestion] !== null;
  const isLastQuestion = currentQuestion === quizData.length - 1;

  return (
    <Card className="mx-2">
      {/* Question Header */}
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle>
            Question {currentQuestion + 1} of {quizData.length}
          </CardTitle>
          <span className="text-sm text-muted-foreground">
            {Math.round((currentQuestion + 1) / quizData.length * 100)}%
          </span>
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
              {question.explanation}
            </p>
          </div>
        )}
      </CardContent>

      {/* Actions */}
      <CardFooter className="flex justify-between gap-3 pt-6 border-t">
        {/* Show Explanation Button (only if not already shown) */}
        {!showExplanation && (
          <Button
            onClick={() => setShowExplanation(true)}
            variant="outline"
            disabled={!isAnswered}
          >
            Show Explanation
          </Button>
        )}

        {/* Next/Finish Button */}
        <Button
          onClick={handleNext}
          disabled={!isAnswered || savingResult}
          className="ml-auto"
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
  );
}
