import ResumeBuilder from "@/components/resume-builder";

export const metadata = {
  title: "Resume Builder | AI Career Coach",
  description: "Build a professional resume with AI assistance.",
};

export default function ResumePage() {
  return (
    <div className="scroll-behavior-smooth">
      <div className="mb-8 space-y-3 text-center">
        <h1 className="text-5xl md:text-6xl font-bold gradient-title text-center">
          Resume Builder
        </h1>
        <p className="text-lg text-muted-foreground text-center mx-auto">
          Create a professional resume with AI-powered suggestions tailored to your career goals
        </p>
      </div>
      <div className="container mx-auto px-4">
        <ResumeBuilder />
      </div>
    </div>
  );
}
