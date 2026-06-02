import { Outlet } from "react-router-dom";
import { SiteFooter } from "@/shared/layout/SiteFooter";
import { SiteHeader } from "@/shared/layout/SiteHeader";
import { FeedbackNudge } from "@/features/home/ui/FeedbackNudge";

function App() {
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,_#f8fafc_0%,_#ffffff_18%,_#f8fafc_100%)] text-slate-900">
      <SiteHeader />
      <main>
        <Outlet />
      </main>
      <SiteFooter />
      <FeedbackNudge />
    </div>
  );
}

export default App;
