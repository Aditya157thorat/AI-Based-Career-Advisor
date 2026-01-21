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
      <div className="mb-5">
        <h1 className="text-6xl font-bold gradient-title">Industry Insights</h1>
      </div>

      {/* Render the dashboard view component with dummy data */}
      <DashboardView />
    </div>
  );
}