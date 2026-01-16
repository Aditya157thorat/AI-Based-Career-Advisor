import { Brain, Target, Trophy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function StatsCards({ assessments }) {
  const getAverageScore = () => {
    if (!assessments?.length) return 0;
    const total = assessments.reduce(
      (sum, assessment) => sum + assessment.quizScore,
      0
    );
    return (total / assessments.length).toFixed(1);
  };

  const getLatestAssessment = () => {
    if (!assessments?.length) return null;
    return assessments[0];
  };

  const getTotalQuestions = () => {
    if (!assessments?.length) return 0;
    return assessments.reduce(
      (sum, assessment) => sum + assessment.questions.length,
      0
    );
  };

  const averageScore = getAverageScore();
  const latestScore = getLatestAssessment()?.quizScore.toFixed(1) || 0;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {/* Average Score Card */}
      <Card className="hover:border-primary/50 transition-colors">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">Average Score</CardTitle>
          <div className="p-2 bg-yellow-500/10 rounded-lg">
            <Trophy className="h-5 w-5 text-yellow-500" />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <div className="text-4xl font-bold tracking-tight">{averageScore}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              Across all assessments
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Performance</span>
              <span className="font-semibold">{averageScore}%</span>
            </div>
            <Progress value={averageScore} className="h-1.5" />
          </div>
        </CardContent>
      </Card>

      {/* Questions Practiced Card */}
      <Card className="hover:border-primary/50 transition-colors">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Questions Practiced
          </CardTitle>
          <div className="p-2 bg-blue-500/10 rounded-lg">
            <Brain className="h-5 w-5 text-blue-500" />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <div className="text-4xl font-bold tracking-tight">{getTotalQuestions()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Total questions answered
            </p>
          </div>
          <div className="text-xs text-muted-foreground bg-secondary/50 rounded-lg p-2 text-center">
            {assessments?.length || 0} assessment{(assessments?.length || 0) !== 1 ? "s" : ""}
          </div>
        </CardContent>
      </Card>

      {/* Latest Score Card */}
      <Card className="hover:border-primary/50 transition-colors">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">Latest Score</CardTitle>
          <div className="p-2 bg-green-500/10 rounded-lg">
            <Target className="h-5 w-5 text-green-500" />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <div className="text-4xl font-bold tracking-tight">
              {latestScore}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Most recent quiz
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Score</span>
              <span className="font-semibold">{latestScore}%</span>
            </div>
            <Progress value={latestScore} className="h-1.5" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
