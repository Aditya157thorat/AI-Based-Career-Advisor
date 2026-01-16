"use client";

import { useState } from "react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import QuizResult from "./quiz-result";
import { Calendar, Target, TrendingUp } from "lucide-react";

export default function QuizList({ assessments }) {
  const router = useRouter();
  const [selectedQuiz, setSelectedQuiz] = useState(null);

  const getScoreBadgeColor = (score) => {
    if (score >= 80) return "bg-green-500/10 text-green-700 border-green-500/20";
    if (score >= 60) return "bg-yellow-500/10 text-yellow-700 border-yellow-500/20";
    return "bg-red-500/10 text-red-700 border-red-500/20";
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="gradient-title text-3xl md:text-4xl">
                Recent Quizzes
              </CardTitle>
              <CardDescription>
                Review your past quiz performance and track progress
              </CardDescription>
            </div>
            <Button onClick={() => router.push("/interview/mock")}>
              Start New Quiz
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {assessments?.map((assessment, i) => (
              <Card
                key={assessment.id}
                className="cursor-pointer hover:bg-muted/50 transition-all duration-200 border hover:border-primary/50"
                onClick={() => setSelectedQuiz(assessment)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg md:text-xl mb-2">
                        Quiz {i + 1}
                      </CardTitle>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge 
                          variant="outline"
                          className={`border ${getScoreBadgeColor(assessment.quizScore)} font-semibold`}
                        >
                          <Target className="h-3 w-3 mr-1" />
                          Score: {assessment.quizScore.toFixed(1)}%
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          <Calendar className="h-3 w-3 mr-1" />
                          {format(
                            new Date(assessment.createdAt),
                            "MMM dd, yyyy"
                          )}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>

                {/* Visual score indicator */}
                <CardContent className="pb-3">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-muted-foreground">Performance</span>
                      <span className="font-semibold">{assessment.quizScore.toFixed(1)}%</span>
                    </div>
                    <Progress value={assessment.quizScore} className="h-2" />
                  </div>
                </CardContent>

                {/* Improvement tip */}
                {assessment.improvementTip && (
                  <CardContent className="pt-0 border-t">
                    <div className="flex gap-2 items-start pt-3">
                      <TrendingUp className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-muted-foreground">
                        {assessment.improvementTip}
                      </p>
                    </div>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selectedQuiz} onOpenChange={() => setSelectedQuiz(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle></DialogTitle>
          </DialogHeader>
          <QuizResult
            result={selectedQuiz}
            hideStartNew
            onStartNew={() => router.push("/interview/mock")}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
