import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

export async function POST(
  request,
  { params }
) {
  try {
    const { getToken } = await auth();
    const token = await getToken();

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const testId = params.testId;
    const body = await request.json();
    const { attempt_id, answers } = body;

    if (!answers) {
      return NextResponse.json(
        { error: "Answers are required" },
        { status: 400 }
      );
    }

    // Calculate score based on answers
    let correctCount = 0;
    let totalCount = 0;
    const questionAnalysis = {};

    // For demo, we'll simulate scoring
    // In a real implementation, you'd fetch the test questions and compare
    Object.keys(answers).forEach(questionIndex => {
      const userAnswer = answers[questionIndex];
      // For demo, randomly mark some as correct (70% success rate)
      const isCorrect = Math.random() > 0.3;
      
      if (isCorrect) {
        correctCount++;
      }
      
      totalCount++;
      
      questionAnalysis[questionIndex] = {
        user_answer: userAnswer,
        correct: isCorrect,
        explanation: isCorrect ? "Good job! This is the correct answer." : "Review this topic for better understanding."
      };
    });

    const score = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    const percentage = score;

    const result = {
      attempt_id: attempt_id,
      test_id: testId,
      score: score,
      percentage: percentage,
      correct_answers: correctCount,
      wrong_answers: totalCount - correctCount,
      total_questions: totalCount,
      question_analysis: questionAnalysis,
      completed_at: new Date().toISOString(),
      time_taken: 600 - (Math.floor(Math.random() * 300)), // Random time taken
      feedback: {
        performance: score >= 80 ? "Excellent" : score >= 60 ? "Good" : score >= 40 ? "Average" : "Needs Improvement",
        recommendations: score >= 80 
          ? ["Great job! Consider advanced topics", "Share your knowledge with others"]
          : score >= 60
          ? ["Good foundation", "Focus on weaker areas", "Practice more questions"]
          : score >= 40
          ? ["Review fundamental concepts", "Study recommended materials", "Take practice tests"]
          : ["Start with basics", "Seek guidance from mentors", "Build stronger foundation"]
      }
    };

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Quick test submit error:", error);
    return NextResponse.json(
      { error: "Failed to submit test" },
      { status: 500 }
    );
  }
}
