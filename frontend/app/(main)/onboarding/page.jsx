"use client";

import { industries } from "@/data/industries"
import OnboardingForm from "@/app/(main)/onboarding/_components/onboarding-form";
import { useOnboarding } from "@/hooks/useOnboarding";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const OnboardingPage = () => {
  const { isOnboarded, loading } = useOnboarding();
  const router = useRouter();

  // Phase 3: Block access to onboarding after completion
  useEffect(() => {
    const completed = localStorage.getItem("onboarding_complete");
    
    if (completed === "true") {
      router.push("/dashboard");
      return;
    }
    
    if (!loading && isOnboarded) {
      router.push("/dashboard");
    }
  }, [isOnboarded, loading, router]);

  // Show loading state while checking onboarding status
  if (loading) {
    return (
      <main className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Checking onboarding status...</p>
        </div>
      </main>
    );
  }

  // Don't render if already onboarded (will redirect)
  if (isOnboarded) {
    return null;
  }

  return (
    <main>
      <div className="mb-12 space-y-3 text-center">
        <h1 className="text-5xl md:text-6xl font-bold gradient-title text-center">Build Your Profile</h1>
        <p className="text-lg text-muted-foreground text-center mx-auto">
          Help us understand your skills, interests, and career goals so we can provide personalized recommendations
        </p>
      </div>
      <OnboardingForm industries={industries}/>
    </main>
  )
}

export default OnboardingPage