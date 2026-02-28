// UI-ONLY LAYOUT WRAPPER for interview pages
// BACKEND LOGIC (AUTH, INTERVIEW STATE MANAGEMENT) WILL BE ADDED HERE LATER

export default function InterviewLayout({ children }) {
  return (
    <div className="px-5 py-8 md:py-12">
      {/* Layout wrapper only — page-specific titles are in page.jsx */}
      <div className="mx-auto max-w-7xl min-h-[60vh]">
        {children}
      </div>
    </div>
  );
}
