"use client";

import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlayCircle, AlertCircle, Clock, ArrowRight, Users, Zap, Briefcase } from "lucide-react";
import Quiz from "../_component/quiz";
import { mockInterviewQuestions, interviewMetadata } from "@/data/mock-interview-questions";

const MockInterviewPage = () => {
  const [showQuiz, setShowQuiz] = useState(false);
  const [selectedMode, setSelectedMode] = useState("mock-interview");

  // Mode configurations for the intro screen
  const practiceModes = [
    {
      id: "mock-interview",
      title: "Mock Interview",
      description: "Full-length simulated interview with linear progression",
      icon: Briefcase,
      questions: mockInterviewQuestions.length,
      duration: "10-15 min",
      difficulty: "Intermediate",
      features: ["Linear flow", "No going back", "Interview experience"]
    },
    {
      id: "quick-practice",
      title: "Quick Practice",
      description: "Rapid-fire practice with free navigation",
      icon: Zap,
      questions: mockInterviewQuestions.length,
      duration: "5-10 min",
      difficulty: "All Levels",
      features: ["Free navigation", "Change answers", "Instant feedback"]
    },
    {
      id: "role-practice",
      title: "Role-Specific Practice",
      description: "Practice questions tailored to Frontend Development",
      icon: Users,
      questions: mockInterviewQuestions.length,
      duration: "8-12 min",
      difficulty: "Intermediate",
      features: ["Role-focused", "Free navigation", "Targeted questions"]
    }
  ];

  const selectedModeConfig = practiceModes.find(mode => mode.id === selectedMode);

  if (showQuiz) {
    return (
      <div className="space-y-8">
        {/* Interview Header */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-5xl md:text-6xl font-bold mb-2">{interviewMetadata.role}</h1>
              <p className="text-lg text-muted-foreground">
                {interviewMetadata.difficulty} Level • {selectedModeConfig.duration}
              </p>
            </div>
            <Badge variant="outline" className="h-fit">
              {selectedModeConfig.title}
            </Badge>
          </div>
        </div>

        {/* Quiz Component with mode configuration */}
        <Quiz questions={mockInterviewQuestions} mode={selectedMode} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Interview Header with Role Info */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-5xl md:text-6xl font-bold mb-2">{interviewMetadata.role}</h1>
            <p className="text-lg text-muted-foreground">
              {interviewMetadata.difficulty} Level • Choose your practice mode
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              {selectedModeConfig.id === "role-practice" && (
                <>
                  <li>• Frontend Development focused questions</li>
                  <li>• Free navigation to review and change answers</li>
                  <li>• Targeted skill development</li>
                  <li>• Role-specific performance insights</li>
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
