// UI-ONLY PHASE: Mock interview practice flow with dummy questions
// BACKEND & AI INTERVIEW LOGIC WILL BE ADDED HERE LATER
// (e.g., real questions from API, AI response evaluation, scoring, audio/video capture)

"use client";

import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlayCircle, Volume2, AlertCircle, Clock } from "lucide-react";

const MockInterviewPage = () => {
  // Dummy interview data for UI/demo purposes
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const interviewData = {
    role: "Frontend Developer",
    difficulty: "Intermediate",
    totalQuestions: 5,
    estimatedDuration: "10-15 minutes",
    questions: [
      {
        id: 1,
        text: "Tell us about a recent project where you optimized React component performance. What was the challenge and how did you solve it?",
        category: "Technical",
        timeLimit: 120,
      },
      {
        id: 2,
        text: "Describe a situation where you had to work with a difficult team member. How did you handle it?",
        category: "Behavioral",
        timeLimit: 90,
      },
      {
        id: 3,
        text: "What are the key differences between class components and functional components in React?",
        category: "Technical",
        timeLimit: 60,
      },
      {
        id: 4,
        text: "How do you stay updated with the latest technologies and industry trends?",
        category: "Behavioral",
        timeLimit: 90,
      },
      {
        id: 5,
        text: "Explain how you would debug a performance issue in a React application.",
        category: "Technical",
        timeLimit: 120,
      },
    ],
  };

  const currentQuestion = interviewData.questions[currentQuestionIndex];
  const progressPercentage = ((currentQuestionIndex + 1) / interviewData.totalQuestions) * 100;
  const isFirstQuestion = currentQuestionIndex === 0;
  const isLastQuestion = currentQuestionIndex === interviewData.totalQuestions - 1;

  const handleNext = () => {
    if (!isLastQuestion) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (!isFirstQuestion) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  return (
    <div className="space-y-8">
      {/* Interview Header with Role Info */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-5xl md:text-6xl font-bold mb-2">{interviewData.role}</h1>
            <p className="text-lg text-muted-foreground">
              {interviewData.difficulty} Level • {interviewData.estimatedDuration}
            </p>
          </div>
          <Badge variant="outline" className="h-fit">
            {currentQuestionIndex + 1}/{interviewData.totalQuestions}
          </Badge>
        </div>
      </div>

      {/* Progress Section */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm font-semibold">Progress</span>
          <span className="text-sm font-medium text-primary">
            {Math.round(progressPercentage)}% Complete
          </span>
        </div>
        <div className="w-full bg-secondary rounded-full h-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-primary to-blue-500 h-3 rounded-full transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Current Question Card */}
      <Card className="border-2 border-primary/20">
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <CardTitle className="text-2xl md:text-3xl leading-relaxed mb-4">
                {currentQuestion.text}
              </CardTitle>
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-blue-500/10 text-blue-700 border-blue-500/20">
                  {currentQuestion.category}
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {Math.floor(currentQuestion.timeLimit / 60)}:{String(currentQuestion.timeLimit % 60).padStart(2, "0")}
                </Badge>
              </div>
            </div>
            <button
              className="p-2 hover:bg-secondary/80 rounded-lg transition-colors flex-shrink-0"
              title="Read question aloud"
            >
              <Volume2 className="h-6 w-6 text-primary" />
            </button>
          </div>
        </CardHeader>
      </Card>

      {/* Recording Area */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Your Response
          </CardTitle>
          <CardDescription>
            Speak naturally and clearly. Take your time to think before answering.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Camera/Audio Placeholder */}
          <div className="bg-secondary/50 rounded-lg p-12 flex flex-col items-center justify-center min-h-[240px] border-2 border-dashed border-secondary">
            <div className="text-center space-y-3">
              <div className="p-4 bg-primary/10 rounded-full inline-block">
                <PlayCircle className="h-10 w-10 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground mb-1">
                  Camera & Microphone Ready
                </p>
                <p className="text-sm text-muted-foreground">
                  Click "Record" when ready to begin your response
                </p>
              </div>
            </div>
          </div>

          {/* Transcript Placeholder */}
          <div className="bg-secondary/30 rounded-lg p-4 min-h-[100px] border border-secondary">
            <p className="text-sm text-muted-foreground italic">
              Your response transcript will appear here as you speak...
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Info Banner */}
      <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-4 flex gap-3">
        <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-muted-foreground">
          This is a practice interview. Your response is not being recorded. Backend recording and AI evaluation will be added later.
        </div>
      </div>

      {/* Navigation */}
      <div className="flex gap-3 justify-between pt-4 border-t">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={isFirstQuestion}
          className="px-6"
        >
          ← Previous
        </Button>

        <Button
          onClick={handleNext}
          disabled={isLastQuestion}
          className="px-6"
        >
          Next Question →
        </Button>
      </div>

      {/* Last Question Notice */}
      {isLastQuestion && (
        <Card className="bg-primary/5 border-primary/30">
          <CardContent className="pt-6">
            <p className="font-medium text-foreground mb-2">
              Last Question
            </p>
            <p className="text-sm text-muted-foreground">
              After reviewing this answer, you'll see a summary of your interview performance.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MockInterviewPage;
