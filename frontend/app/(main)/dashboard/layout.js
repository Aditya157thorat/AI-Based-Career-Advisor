// UI-ONLY LAYOUT WRAPPER for dashboard pages
// BACKEND LOGIC (AUTH, MIDDLEWARE, DATA PREFETCHING) WILL BE ADDED HERE LATER

export default function DashboardLayout({ children }) {
  return (
    <div className="px-5">
      {/* Layout wrapper only — page-specific titles are in page.jsx */}
      <div className="min-h-[60vh]">
        {children}
      </div>
    </div>
  );
}
