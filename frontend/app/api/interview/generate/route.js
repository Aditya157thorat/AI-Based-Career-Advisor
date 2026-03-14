import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    console.log("[Interview Frontend] Request body:", body);

    // Get the auth token from the request
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.error("[Interview Frontend] Missing or invalid authorization header");
      return NextResponse.json(
        { error: 'Authorization required' },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    console.log("[Interview Frontend] Token extracted successfully");

    // Call backend API
    console.log("[Interview Frontend] Calling backend API...");
    const response = await fetch('http://localhost:5000/api/interview/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    console.log(`[Interview Frontend] Backend response status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Interview Frontend] Backend error:', errorText);
      console.error('[Interview Frontend] Status:', response.status);
      
      return NextResponse.json(
        { 
          error: 'Failed to generate interview from backend',
          details: errorText,
          status: response.status 
        },
        { status: response.status }
      );
    }

    // Parse response safely
    let data;
    try {
      const responseText = await response.text();
      console.log("[Interview Frontend] Raw response:", responseText);
      
      if (!responseText || responseText.trim().length === 0) {
        throw new Error("Empty response from backend");
      }
      
      data = JSON.parse(responseText);
      console.log("[Interview Frontend] Parsed data:", data);
      console.log(`[Interview Frontend] Generated ${data.questions?.length || 0} questions`);
      
      // Validate response structure
      if (!data || !data.questions) {
        throw new Error("Invalid response structure");
      }
      
    } catch (parseError) {
      console.error("[Interview Frontend] JSON parsing error:", parseError);
      return NextResponse.json(
        { 
          error: 'Invalid JSON response from backend',
          details: parseError.message
        },
        { status: 500 }
      );
    }

    return NextResponse.json(data);

  } catch (error) {
    console.error('[Interview Frontend] Critical error:', error);
    console.error('[Interview Frontend] Stack:', error.stack);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error.message 
      },
      { status: 500 }
    );
  }
}
