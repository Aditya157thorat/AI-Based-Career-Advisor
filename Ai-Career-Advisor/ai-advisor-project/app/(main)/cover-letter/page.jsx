"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Copy, CheckCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@clerk/nextjs";

export default function CoverLetterPage() {
  const { getToken } = useAuth();
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [generatedLetter, setGeneratedLetter] = useState("");
  const [copied, setCopied] = useState(false);
  const [userName, setUserName] = useState("Applicant Name");

  // Fetch user profile to get user's name
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = await getToken();
        if (!token) return;

        const response = await fetch("/api/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const profileData = await response.json();
          // Extract name from profile or use default
          const name = profileData.name || profileData.firstName || "Applicant Name";
          setUserName(name);
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      }
    };

    fetchUserProfile();
  }, [getToken]);

  const generateCoverLetter = async (variant = "standard") => {
    // PHASE 5: Prevent Empty Requests - Input validation
    if (!jobTitle.trim() || !company.trim()) {
      toast.error("Job title and company name are required");
      return;
    }
    
    if (description.trim().length < 20) {
      toast.error("Job description must be at least 20 characters long");
      return;
    }
    
    setLoading(true);
    if (variant === "standard") {
      setGeneratedLetter("");
    }

    try {
      console.log("[Cover Letter UI] Generating cover letter with variant:", variant);
      
      const response = await fetch("/api/generate-cover-letter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          job_title: jobTitle.trim(),
          company_name: company.trim(),
          job_description: description.trim(),
          user_name: userName,
          variant: variant
        }),
      });

      console.log("[Cover Letter UI] Response status:", response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Unknown error" }));
        console.error("[Cover Letter UI] Backend error:", errorData);
        throw new Error(errorData.error || "Failed to generate cover letter");
      }

      const data = await response.json();
      console.log("[Cover Letter UI] Response data:", { 
        hasCoverLetter: !!data.data,
        length: data.data?.length,
        hasWarning: !!data.warning 
      });
      console.log("[Cover Letter UI] Backend response successful");
      
      // PHASE 4: Fix Frontend Fetch Handling - Validate structured responses
      if (!data.success) {
        console.error("[Cover Letter UI] Backend error:", data);
        toast.error(data.error || "Cover letter generation failed");
        return;
      }
      
      if (!data.data) {
        toast.error("No cover letter generated");
        return;
      }
      
      setGeneratedLetter(data.data);
      
      if (data.warning) {
        toast.warning(data.warning);
      } else if (variant === "standard") {
        toast.success("Cover letter generated successfully!");
      } else {
        toast.success("Cover letter regenerated!");
      }
      
    } catch (error) {
      console.error("[Cover Letter UI] Error generating cover letter:", error);
      
      // PHASE 7: Prevent Server Crash - Show user-friendly error
      if (error.message.includes("Failed to connect")) {
        toast.error("Unable to connect to the server. Please check your internet connection.");
      } else if (error.message.includes("timeout")) {
        toast.error("Request timed out. Please try again.");
      } else {
        toast.error(error.message || "Failed to generate cover letter. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    generateCoverLetter("standard");
  };

  const handleRegenerate = () => {
    generateCoverLetter("random");
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedLetter);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
  <div>
    <div className="mb-12 space-y-3 text-center">
      <h1 className="text-5xl md:text-6xl font-bold gradient-title text-center">
        Cover Letter Generator
      </h1>
      <p className="text-lg text-muted-foreground text-center mx-auto">
        Generate a tailored cover letter for your job applications in seconds using AI
      </p>
    </div>

    <div className="container mx-auto px-4 max-w-4xl">
      <div className="grid gap-6 md:grid-cols-2">
        {/* Input Form */}
        <Card>
          <CardHeader>
            <CardTitle>Job Details</CardTitle>
            <CardDescription>
              Provide information about the job you're applying for.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="title" className="text-sm font-medium">
                  Job Title
                </label>
                <Input
                  id="title"
                  placeholder="e.g. Software Engineer"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="company" className="text-sm font-medium">
                  Company Name
                </label>
                <Input
                  id="company"
                  placeholder="e.g. Acme Corp"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="desc" className="text-sm font-medium">
                  Job Description
                </label>
                <Textarea
                  id="desc"
                  placeholder="Paste the job description here..."
                  className="min-h-[200px]"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  "Generate Cover Letter"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Output Display */}
        <div className="space-y-6">
          {generatedLetter ? (
            <Card className="h-full flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle>Generated Letter</CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRegenerate}
                    disabled={loading}
                    className="h-8 px-3"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <RefreshCw className="h-4 w-4 mr-1" />
                        Regenerate
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={copyToClipboard}
                    className="h-8 w-8"
                  >
                    {copied ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-auto max-h-[600px] whitespace-pre-line text-sm leading-relaxed mt-4 bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] rounded-[12px] p-6">
                {generatedLetter}
              </CardContent>
            </Card>
          ) : (
            <Card className="h-full flex items-center justify-center p-8 bg-muted/50 border-dashed">
              <div className="text-center text-muted-foreground">
                <p>Your generated cover letter will appear here.</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  </div>
);
}
