import { NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

export async function POST(request) {
  try {
    console.log("[Cover Letter API] POST request received");
    
    const body = await request.json();
    console.log("[Cover Letter API] Request body:", {
      job_title: body.job_title,
      company_name: body.company_name,
      user_name: body.user_name,
      description_length: body.job_description?.length
    });
    
    // PHASE 5: Prevent Empty Requests
    if (!body) {
      console.log("[Cover Letter API] Invalid request body");
      return NextResponse.json({
        success: false,
        error: "Invalid request body"
      }, { status: 400 });
    }

    const { job_title, company_name, job_description } = body;
    
    if (!job_title || !company_name || !job_description) {
      console.log("[Cover Letter API] Missing required fields:", { job_title, company_name, has_job_description: !!job_description });
      return NextResponse.json({
        success: false,
        error: "Missing required fields"
      }, { status: 400 });
    }

    if (job_description.trim().length < 20) {
      console.log("[Cover Letter API] Job description too short:", job_description.trim().length);
      return NextResponse.json({
        success: false,
        error: "Job description too short"
      }, { status: 400 });
    }

    console.log("[Cover Letter API] Forwarding to backend");
    
    // Handle variant for regeneration
    const url = new URL(`${BACKEND_URL}/api/generate-cover-letter`);
    if (body.variant) {
      url.searchParams.set('variant', body.variant);
    }

    const response = await fetch(url.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        job_title: job_title.trim(),
        company_name: company_name.trim(),
        job_description: job_description.trim(),
        user_name: body.user_name?.trim() || "Applicant Name"
      }),
    });

    console.log("[Cover Letter API] Backend response status:", response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: "Unknown error" }));
      console.error("[Cover Letter API] Backend error:", errorData);
      return NextResponse.json({
        success: false,
        error: errorData.error || "Failed to generate cover letter"
      }, { status: response.status });
    }

    const data = await response.json();
    console.log("[Cover Letter API] Backend response successful");
    
    // Validate AI response
    if (!data.cover_letter || typeof data.cover_letter !== 'string') {
      console.error("[Cover Letter API] Invalid response format:", data);
      return NextResponse.json({
        success: false,
        error: "Invalid response format from backend"
      }, { status: 500 });
    }

    if (data.cover_letter.length < 50) {
      console.error("[Cover Letter API] Response too short:", data.cover_letter.length);
      return NextResponse.json({
        success: false,
        error: "Generated cover letter is too short"
      }, { status: 500 });
    }
    
    console.log("[Cover Letter API] Cover letter generated successfully");
    return NextResponse.json({
      success: true,
      data: data.cover_letter,
      warning: data.warning
    }, { status: 200 });
    
  } catch (error) {
    console.error("[Cover Letter API] Critical error:", error);
    return NextResponse.json({
      success: false,
      error: error.message || "Failed to generate cover letter"
    }, { status: 500 });
  }
}
