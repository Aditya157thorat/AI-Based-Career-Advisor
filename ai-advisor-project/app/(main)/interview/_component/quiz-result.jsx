"use client";

import { Trophy, CheckCircle2, XCircle, Lightbulb, Clock, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export default function QuizResult({ result }) {
  if (!result) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No result data available.</p>
      </div>
    );
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return "text-green-600";
    if (percentage >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreLabel = (percentage) => {
    if (percentage >= 80) return "Excellent";
    if (percentage >= 60) return "Good";
    return "Needs Improvement";
  };

  return (
    <div className="mx-auto space-y-6">
      {/* Header with Trophy */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-yellow-500/10 rounded-lg">
          <Trophy className="h-7 w-7 text-yellow-500" />
        </div>
        <h1 className="text-4xl font-bold">Test Complete!</h1>
      </div>

      {/* Score Overview */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Main Score */}
            <div className="text-center">
              <div className={`text-4xl font-bold ${getScoreColor(result.percentage)}`}>
                {result.correct_answers}/{result.total_questions}
              </div>
              <p className="text-sm text-muted-foreground mt-1">Score</p>
              <Badge variant="outline" className="mt-2">
                {getScoreLabel(result.percentage)}
              </Badge>
            </div>

            {/* Percentage */}
            <div className="text-center">
              <div className={`text-4xl font-bold ${getScoreColor(result.percentage)}`}>
                {result.percentage.toFixed(1)}%
              </div>
              <p className="text-sm text-muted-foreground mt-1">Accuracy</p>
              <Progress value={result.percentage} className="mt-2" />
            </div>

            {/* Correct Answers */}
            <div className="text-center">
              <div className="text-4xl font-bold text-green-600">
                {result.correct_answers}
              </div>
              <p className="text-sm text-muted-foreground mt-1">Correct</p>
              <div className="flex items-center justify-center gap-1 mt-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="text-xs text-muted-foreground">
                  {result.correct_answers}/{result.total_questions}
                </span>
              </div>
            </div>

            {/* Time Taken */}
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600">
                {formatTime(result.time_taken)}
              </div>
              <p className="text-sm text-muted-foreground mt-1">Time Taken</p>
              <div className="flex items-center justify-center gap-1 mt-2">
                <Clock className="h-4 w-4 text-blue-500" />
                <span className="text-xs text-muted-foreground">
                  {result.time_taken && result.total_questions && result.total_questions > 0
                    ? `Avg: ${Math.round(result.time_taken / result.total_questions)}s/question`
                    : 'Avg: --s/question'}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Question-wise Feedback */}
      {result.question_feedback && result.question_feedback.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Target className="h-5 w-5" />
              Question Feedback
            </h3>
            <div className="space-y-4">
              {result.question_feedback.map((feedback, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm font-medium">Question {index + 1}</span>
                        <Badge variant={feedback.result === 'correct' ? "default" : feedback.result === 'incorrect' ? "destructive" : "secondary"}>
                          {feedback.result === 'correct' ? 'Correct' : feedback.result === 'incorrect' ? 'Incorrect' : 'Not Answered'}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {feedback.question}
                      </p>
                    </div>
                    <div className="ml-4">
                      {feedback.result === 'correct' ? (
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                      ) : feedback.result === 'incorrect' ? (
                        <XCircle className="h-5 w-5 text-red-500" />
                      ) : (
                        <Lightbulb className="h-5 w-5 text-yellow-500" />
                      )}
                    </div>
                  </div>
                  
                  {/* User Answer */}
                  <div className="mb-2">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Your Answer:</p>
                    <p className="text-sm bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-2 rounded border border-gray-200 dark:border-gray-700 whitespace-pre-wrap">
                      {(() => {
                        if (!feedback.user_answer && feedback.user_answer !== 0) {
                          return "Not Answered";
                        }
                        
                        // For MCQ questions, user_answer is an index (0, 1, 2, 3)
                        // Convert it to the actual option text
                        if (typeof feedback.user_answer === 'number' && feedback.options) {
                          const optionIndex = feedback.user_answer;
                          if (optionIndex >= 0 && optionIndex < feedback.options.length) {
                            return `${String.fromCharCode(65 + optionIndex)}. ${feedback.options[optionIndex]}`;
                          }
                          return `Option ${optionIndex + 1}`;
                        }
                        
                        // For text answers, trim the string
                        if (typeof feedback.user_answer === 'string') {
                          return feedback.user_answer.trim() || "No answer provided";
                        }
                        
                        // Fallback
                        return String(feedback.user_answer);
                      })()}
                    </p>
                  </div>

                  {/* Feedback */}
                  {feedback.feedback && (
                    <div className="mb-2">
                      <p className="text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1">
                        <Lightbulb className="h-3 w-3" />
                        Feedback:
                      </p>
                      <p className="text-sm text-blue-600">{feedback.feedback}</p>
                    </div>
                  )}

                  {/* Expected Keywords */}
                  {feedback.expected_keywords && feedback.expected_keywords.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Expected Keywords:</p>
                      <div className="flex flex-wrap gap-1">
                        {feedback.expected_keywords.map((keyword, kidx) => (
                          <Badge key={kidx} variant="outline" className="text-xs">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <Card>
        <CardFooter className="flex justify-between">
          <Button variant="outline" onClick={() => window.location.href = "/interview"}>
            Back to Tests
          </Button>
          <Button onClick={() => window.location.reload()}>
            Try Another Test
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
