import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

// Demo quick test questions for different domains
const DEMO_QUESTIONS = {
  "Technology": [
    {
      question: "What is the primary purpose of version control systems like Git?",
      options: [
        "Code compilation",
        "Tracking changes and collaboration",
        "Database management",
        "User interface design"
      ],
      correct: 1,
      difficulty: "Easy",
      category: "Technical"
    },
    {
      question: "Which programming paradigm focuses on immutable data and pure functions?",
      options: [
        "Object-Oriented Programming",
        "Procedural Programming",
        "Functional Programming",
        "Imperative Programming"
      ],
      correct: 2,
      difficulty: "Medium",
      category: "Technical"
    },
    {
      question: "What is the time complexity of binary search?",
      options: [
        "O(n)",
        "O(log n)",
        "O(n²)",
        "O(1)"
      ],
      correct: 1,
      difficulty: "Medium",
      category: "Technical"
    },
    {
      question: "Which HTTP status code indicates a successful request?",
      options: [
        "404",
        "500",
        "200",
        "301"
      ],
      correct: 2,
      difficulty: "Easy",
      category: "Technical"
    },
    {
      question: "What is the main advantage of microservices architecture?",
      options: [
        "Single codebase",
        "Independent deployment and scaling",
        "Simplified database design",
        "Reduced network calls"
      ],
      correct: 1,
      difficulty: "Hard",
      category: "Architecture"
    },
    {
      question: "Which design pattern ensures a class has only one instance?",
      options: [
        "Factory Pattern",
        "Singleton Pattern",
        "Observer Pattern",
        "Strategy Pattern"
      ],
      correct: 1,
      difficulty: "Medium",
      category: "Design Patterns"
    },
    {
      question: "What is the purpose of API rate limiting?",
      options: [
        "Improve response time",
        "Prevent abuse and ensure fair usage",
        "Encrypt data",
        "Reduce database size"
      ],
      correct: 1,
      difficulty: "Easy",
      category: "DevOps"
    },
    {
      question: "Which testing approach focuses on testing individual components?",
      options: [
        "Integration Testing",
        "End-to-End Testing",
        "Unit Testing",
        "Performance Testing"
      ],
      correct: 2,
      difficulty: "Easy",
      category: "Testing"
    }
  ],
  "Business": [
    {
      question: "What is the primary goal of market analysis?",
      options: [
        "Reduce costs",
        "Understand customers and competition",
        "Increase social media presence",
        "Improve office productivity"
      ],
      correct: 1,
      difficulty: "Easy",
      category: "Marketing"
    },
    {
      question: "Which metric measures customer satisfaction?",
      options: [
        "Return on Investment",
        "Net Promoter Score",
        "Revenue Growth",
        "Market Share"
      ],
      correct: 1,
      difficulty: "Medium",
      category: "Analytics"
    },
    {
      question: "What is a SWOT analysis used for?",
      options: [
        "Financial reporting",
        "Strategic planning",
        "Product development",
        "Quality assurance"
      ],
      correct: 1,
      difficulty: "Easy",
      category: "Strategy"
    },
    {
      question: "Which business model focuses on recurring revenue?",
      options: [
        "One-time sales",
        "Subscription model",
        "Freemium model",
        "Advertising model"
      ],
      correct: 1,
      difficulty: "Medium",
      category: "Business Models"
    },
    {
      question: "What is the purpose of a minimum viable product (MVP)?",
      options: [
        "Perfect product launch",
        "Test market with minimal features",
        "Maximize initial investment",
        "Replace market research"
      ],
      correct: 1,
      difficulty: "Medium",
      category: "Product Management"
    },
    {
      question: "Which financial statement shows cash flow?",
      options: [
        "Balance Sheet",
        "Income Statement",
        "Cash Flow Statement",
        "Equity Statement"
      ],
      correct: 2,
      difficulty: "Easy",
      category: "Finance"
    },
    {
      question: "What is customer acquisition cost (CAC)?",
      options: [
        "Total revenue per customer",
        "Cost to gain a new customer",
        "Customer lifetime value",
        "Product development cost"
      ],
      correct: 1,
      difficulty: "Medium",
      category: "Marketing"
    },
    {
      question: "Which leadership style emphasizes team input?",
      options: [
        "Autocratic",
        "Democratic",
        "Laissez-faire",
        "Transactional"
      ],
      correct: 1,
      difficulty: "Easy",
      category: "Management"
    }
  ],
  "General": [
    {
      question: "What is the most important skill for career growth?",
      options: [
        "Technical expertise only",
        "Continuous learning and adaptability",
        "Working long hours",
        "Avoiding all mistakes"
      ],
      correct: 1,
      difficulty: "Easy",
      category: "Career Development"
    },
    {
      question: "How should you approach difficult feedback?",
      options: [
        "Ignore it completely",
        "Listen actively and learn from it",
        "Argue against it immediately",
        "Take it personally"
      ],
      correct: 1,
      difficulty: "Medium",
      category: "Soft Skills"
    },
    {
      question: "What is effective networking primarily about?",
      options: [
        "Collecting business cards",
        "Building genuine relationships",
        "Attending every event",
        "Talking about yourself"
      ],
      correct: 1,
      difficulty: "Easy",
      category: "Career Development"
    },
    {
      question: "Which time management technique is most effective?",
      options: [
        "Working continuously without breaks",
        "Prioritizing important and urgent tasks",
        "Multitasking on everything",
        "Starting with the easiest tasks"
      ],
      correct: 1,
      difficulty: "Medium",
      category: "Productivity"
    },
    {
      question: "What makes a good team player?",
      options: [
        "Always agreeing with everyone",
        "Communicating and collaborating effectively",
        "Working independently always",
        "Being the loudest voice"
      ],
      correct: 1,
      difficulty: "Easy",
      category: "Soft Skills"
    },
    {
      question: "How should you handle career uncertainty?",
      options: [
        "Give up and stay stuck",
        "Research options and take small steps",
        "Wait for the perfect opportunity",
        "Follow others' paths exactly"
      ],
      correct: 1,
      difficulty: "Medium",
      category: "Career Development"
    },
    {
      question: "What is the key to successful goal setting?",
      options: [
        "Setting vague ambitious goals",
        "Making goals specific and actionable",
        "Keeping goals secret",
        "Changing goals frequently"
      ],
      correct: 1,
      difficulty: "Easy",
      category: "Personal Development"
    },
    {
      question: "Which approach helps with work-life balance?",
      options: [
        "Working 24/7",
        "Setting boundaries and priorities",
        "Saying yes to everything",
        "Ignoring personal needs"
      ],
      correct: 1,
      difficulty: "Medium",
      category: "Wellness"
    }
  ]
};

export async function POST(request) {
  try {
    const { getToken } = await auth();
    const token = await getToken();

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Backend now uses stored profile - no body needed
    const response = await fetch(`${BACKEND_URL}/api/quick/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({}), // Empty body since backend uses profile
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        { error: errorData.error || "Failed to generate quick test" },
        { status: response.status }
      );
    }

    const testData = await response.json();
    return NextResponse.json(testData, { status: 200 });
  } catch (error) {
    console.error("Quick test generate error:", error);
    return NextResponse.json(
      { error: "Failed to generate quick test" },
      { status: 500 }
    );
  }
}
