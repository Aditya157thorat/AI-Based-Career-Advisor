// Mock interview questions for frontend-only implementation
// This data structure is designed to be backend-ready for future Flask API integration

export const mockInterviewQuestions = [
  {
    id: 1,
    question: "What is the primary purpose of React hooks?",
    options: [
      "To style React components",
      "To manage state and side effects in functional components",
      "To handle routing in React applications",
      "To connect React to a database"
    ],
    correctAnswer: "To manage state and side effects in functional components"
  },
  {
    id: 2,
    question: "Which of the following is a valid way to handle API calls in React?",
    options: [
      "Directly in the render method",
      "Using useEffect with empty dependency array",
      "In the constructor of a functional component",
      "Using setState during render"
    ],
    correctAnswer: "Using useEffect with empty dependency array"
  },
  {
    id: 3,
    question: "What is the virtual DOM?",
    options: [
      "A copy of the real DOM kept in memory",
      "A new web browser technology",
      "A database for React applications",
      "A styling system for React components"
    ],
    correctAnswer: "A copy of the real DOM kept in memory"
  },
  {
    id: 4,
    question: "How would you describe a situation where you had to learn a new technology quickly?",
    options: [
      "I avoid new technologies and stick to what I know",
      "I prefer others to handle new technologies",
      "I actively seek documentation, tutorials, and hands-on practice",
      "I wait for formal training before learning"
    ],
    correctAnswer: "I actively seek documentation, tutorials, and hands-on practice"
  },
  {
    id: 5,
    question: "What is the difference between props and state in React?",
    options: [
      "Props are mutable, state is immutable",
      "Props are passed from parent to child, state is managed within a component",
      "State is passed from parent to child, props are managed within a component",
      "There is no difference between them"
    ],
    correctAnswer: "Props are passed from parent to child, state is managed within a component"
  }
];

// Interview metadata for the mock interview experience
export const interviewMetadata = {
  role: "Frontend Developer",
  difficulty: "Intermediate",
  totalQuestions: mockInterviewQuestions.length,
  estimatedDuration: "10-15 minutes",
  description: "Practice your interview skills with realistic technical and behavioral questions."
};
