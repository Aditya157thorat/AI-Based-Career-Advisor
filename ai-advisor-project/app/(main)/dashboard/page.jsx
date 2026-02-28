// UI-ONLY PHASE: Displays industry insights dashboard with dummy data
// BACKEND & ANALYTICS LOGIC WILL BE ADDED HERE LATER
// (e.g., fetch real data from Flask API, auth guards, caching, etc.)

import Link from "next/link";
import { Button } from "@/components/ui/button";
import DashboardView from "./_components/dashboard-view";

export default function DashboardPage() {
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