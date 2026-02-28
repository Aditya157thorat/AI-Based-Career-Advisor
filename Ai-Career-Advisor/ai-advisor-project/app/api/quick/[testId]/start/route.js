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
    
    // Create a simple attempt session for demo
    const attemptData = {
      attempt_id: `attempt_${Date.now()}`,
      test_id: testId,
      remaining_time: 600, // 10 minutes in seconds
      started_at: new Date().toISOString()
    };

    return NextResponse.json(attemptData, { status: 200 });
  } catch (error) {
    console.error("Quick test start error:", error);
    return NextResponse.json(
      { error: "Failed to start test" },
      { status: 500 }
    );
  }
}
