import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

export async function GET(request) {
  try {
    console.log("[Profile API] GET request received");
    
    const { getToken } = await auth();
    const token = await getToken();

    if (!token) {
      console.log("[Profile API] Unauthorized - No token");
      return NextResponse.json({
        success: false,
        error: "Unauthorized"
      }, { status: 401 });
    }

    console.log("[Profile API] Forwarding to backend");
    const response = await fetch(`${BACKEND_URL}/api/profile`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[Profile API] Backend error:", errorText);
      return NextResponse.json({
        success: false,
        error: "Failed to fetch profile",
        details: errorText
      }, { status: response.status });
    }

    const data = await response.json();
    console.log("[Profile API] Profile fetched successfully");
    return NextResponse.json({
      success: true,
      data: data
    }, { status: 200 });
    
  } catch (error) {
    console.error("[Profile API] GET error:", error);
    return NextResponse.json({
      success: false,
      error: "Internal server error",
      details: error.message
    }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    console.log("[Profile API] POST request received");
    
    const { getToken } = await auth();
    const token = await getToken();

    if (!token) {
      console.log("[Profile API] Unauthorized - No token");
      return NextResponse.json({
        success: false,
        error: "Unauthorized - Please sign in"
      }, { status: 401 });
    }

    const body = await request.json();
    console.log("[Profile API] Request body:", {
      hasIndustry: !!body.industry,
      hasSubIndustry: !!body.subIndustry,
      hasExperience: !!body.experience,
      hasSkills: !!body.skills,
      hasGoals: !!body.goals,
      onboarded: body.onboarded
    });

    // PHASE 5: Enhanced validation
    if (!body) {
      console.log("[Profile API] Invalid request body");
      return NextResponse.json({
        success: false,
        error: "Invalid request body - No data received"
      }, { status: 400 });
    }

    // Validate required fields
    const requiredFields = ['industry', 'subIndustry', 'skills', 'goals'];
    const missingFields = requiredFields.filter(field => !body[field]);
    
    if (missingFields.length > 0) {
      console.log("[Profile API] Missing required fields:", missingFields);
      return NextResponse.json({
        success: false,
        error: `Missing required fields: ${missingFields.join(', ')}`
      }, { status: 400 });
    }

    // Validate skills array
    if (!Array.isArray(body.skills) || body.skills.length === 0) {
      console.log("[Profile API] Invalid skills format");
      return NextResponse.json({
        success: false,
        error: "Skills must be a non-empty array"
      }, { status: 400 });
    }

    // Validate goals string
    if (typeof body.goals !== 'string' || body.goals.trim().length === 0) {
      console.log("[Profile API] Invalid goals format");
      return NextResponse.json({
        success: false,
        error: "Goals must be a non-empty string"
      }, { status: 400 });
    }

    console.log("[Profile API] Validation passed, forwarding to backend");
    const response = await fetch(`${BACKEND_URL}/api/profile`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[Profile API] Backend error:", errorText);
      
      // Try to parse backend error for better user feedback
      let errorMessage = "Failed to save profile";
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.error || errorData.message || errorMessage;
      } catch {
        // Use raw text if JSON parsing fails
        if (errorText) {
          errorMessage = `Server error: ${errorText}`;
        }
      }
      
      return NextResponse.json({
        success: false,
        error: errorMessage,
        details: errorText
      }, { status: response.status });
    }

    const data = await response.json();
    console.log("[Profile API] Profile saved successfully");
    return NextResponse.json({
      success: true,
      data: data
    }, { status: 200 });
    
  } catch (error) {
    console.error("[Profile API] POST error:", error);
    console.error("[Profile API] Error stack:", error.stack);
    
    // Provide more specific error messages
    let errorMessage = "Internal server error";
    if (error.name === 'SyntaxError') {
      errorMessage = "Invalid JSON format in request";
    } else if (error.message.includes('fetch')) {
      errorMessage = "Backend service unavailable";
    }
    
    return NextResponse.json({
      success: false,
      error: errorMessage,
      details: error.message
    }, { status: 500 });
  }
}
