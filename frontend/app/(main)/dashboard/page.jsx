"use client";

// UI-ONLY PHASE: Displays industry insights dashboard with dummy data
// BACKEND & ANALYTICS LOGIC WILL BE ADDED HERE LATER
// (e.g., fetch real data from Flask API, auth guards, caching, etc.)

import Link from "next/link";
import { Button } from "@/components/ui/button";
import DashboardView from "./_components/dashboard-view";
import { useOnboarding } from "@/hooks/useOnboarding";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardPage() {
  const { isOnboarded, loading } = useOnboarding();
  const router = useRouter();

  // Phase 2: Restrict redirect to dashboard only
  useEffect(() => {
    const completed = localStorage.getItem("onboarding_complete");
    
    if (!loading && !completed) {
      router.push("/onboarding");
    }
  }, [loading, router]);

  // Show loading state while checking onboarding status
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">Checking onboarding status...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Page-level title */}
      <div className="mb-12 space-y-3 text-center">
        <h1 className="text-5xl md:text-6xl font-bold gradient-title text-center">Industry Insights</h1>
        <p className="text-lg text-muted-foreground text-center mx-auto">
          Explore detailed analytics and insights about your career path
        </p>
      </div>

      {/* Render the dashboard view component with dummy data */}
      <DashboardView />
    </div>
  );
}