import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    console.log("[Frontend API] Received request:", body);

    // TEMPORARY: Skip authentication for testing
    console.log("[Frontend API] Skipping authentication for testing");

    // Call backend API
    const response = await fetch('http://localhost:5000/api/resume/enhance-summary', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // TEMPORARY: Skip auth header for testing
      },
      body: JSON.stringify(body),
    });

    console.log("[Frontend API] Backend response status:", response.status);

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Backend resume enhancement error:', errorData);
      return NextResponse.json(
        { error: 'Failed to enhance summary from backend', details: errorData },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log("[Frontend API] Backend response data:", data);
    return NextResponse.json(data);

  } catch (error) {
    console.error('Resume enhancement API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
