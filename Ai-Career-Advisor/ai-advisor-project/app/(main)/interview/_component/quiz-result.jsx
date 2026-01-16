"use client";

import { Trophy, CheckCircle2, XCircle, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export default function QuizResult({
  result,
  hideStartNew = false,
  onStartNew,
}) {
  if (!result) return null;

  // Calculate stats
  const correctCount = result.questions.filter((q) => q.isCorrect).length;
  const totalCount = result.questions.length;
  const accuracy = ((correctCount / totalCount) * 100).toFixed(1);

  return (
    <div className="mx-auto space-y-6">
      {/* Header with Trophy */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-yellow-500/10 rounded-lg">
          <Trophy className="h-7 w-7 text-yellow-500" />
        </div>
        <h1 className="text-4xl font-bold">Quiz Complete!</h1>
      </div>

      {/* Score Card - Prominent Display */}
      <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="pt-8 space-y-6">
          {/* Large Score Display */}
          <div className="text-center">
            <div className="text-6xl font-bold tracking-tight mb-2">
              {result.quizScore.toFixed(1)}%
            </div>
            <p className="text-lg text-muted-foreground mb-6">Your Score</p>
            <Progress value={result.quizScore} className="h-3 mb-6" />

            {/* Score Details */}
            <div className="grid grid-cols-2 gap-4 mt-8">
              <div className="p-4 bg-green-500/10 rounded-lg border border-green-500/20">
                <div className="text-2xl font-bold text-green-600 mb-1">
                  {correctCount}
                </div>
                <p className="text-sm text-muted-foreground">Correct</p>
              </div>
              <div className="p-4 bg-red-500/10 rounded-lg border border-red-500/20">
                <div className="text-2xl font-bold text-red-600 mb-1">
                  {totalCount - correctCount}
                </div>
                <p className="text-sm text-muted-foreground">Incorrect</p>
              </div>
            </div>
          </div>

          {/* Performance Feedback */}
          {result.improvementTip && (
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 space-y-2">
              <div className="flex items-start gap-3">
                <Lightbulb className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Improvement Tip</p>
                  <p className="text-sm text-muted-foreground">
                    {result.improvementTip}
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Questions Review */}
      {result.questions && result.questions.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Question Review</h2>
            <Badge variant="outline">{correctCount}/{totalCount} Correct</Badge>
          </div>

          <div className="space-y-3">
            {result.questions.map((q, index) => (
              <Card
                key={index}
                className={`border-l-4 transition-colors ${
                  q.isCorrect
                    ? "border-l-green-500 bg-green-500/5 hover:bg-green-500/10"
                    : "border-l-red-500 bg-red-500/5 hover:bg-red-500/10"
                }`}
              >
                <CardContent className="pt-6 space-y-3">
                  {/* Question with Status Icon */}
                  <div className="flex items-start gap-3">
                    {q.isCorrect ? (
                      <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
                    )}
                    <p className="font-medium text-base">{q.question}</p>
                  </div>

                  {/* Answer Details */}
                  <div className="ml-9 space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Your answer:</span>
                      <span
                        className={`font-medium ${
                          q.isCorrect
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {q.userAnswer}
                      </span>
                    </div>

                    {!q.isCorrect && (
                      <div className="flex items-center justify-between pt-2 border-t border-muted">
                        <span className="text-muted-foreground">Correct answer:</span>
                        <span className="font-medium text-green-600">{q.answer}</span>
                      </div>
                    )}
                  </div>

                  {/* Explanation */}
                  <div className="ml-9 mt-3 p-3 bg-secondary/50 rounded-lg border border-secondary">
                    <p className="font-semibold text-sm mb-1">Why?</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {q.explanation}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Footer CTA */}
      {!hideStartNew && (
        <CardFooter className="flex gap-3 pt-4">
          <Button onClick={onStartNew} className="w-full" size="lg">
            Start New Quiz
          </Button>
        </CardFooter>
      )}
    </div>
  );
}
