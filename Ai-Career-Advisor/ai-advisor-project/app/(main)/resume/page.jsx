import ResumeBuilder from "@/components/resume-builder";

export const metadata = {
  title: "Resume Builder | AI Career Coach",
  description: "Build a professional resume with AI assistance.",
};

export default function ResumePage() {
  return (
    <div className="container mx-auto py-6 px-4">
      <ResumeBuilder />
    </div>
  );
}
