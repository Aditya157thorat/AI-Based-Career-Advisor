import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const { domain, role, experience } = body;

    if (!domain || !role || experience === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields: domain, role, experience' },
        { status: 400 }
      );
    }

    // Get the auth token from the request
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authorization required' },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);

    // Call backend API
    const response = await fetch('http://localhost:5000/api/dashboard/insights', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        domain,
        role,
        experience
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Backend insights error:', errorData);
      return NextResponse.json(
        { error: 'Failed to fetch insights from backend' },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Insights API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
