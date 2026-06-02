import { LoaderCircle, Sparkles } from "lucide-react";
import { StoryListItem } from "../ui/StoryListItem";

export function PersonalizedNewsSection({ profile, posts, loading }) {
  if (!profile?.schoolName && !profile?.course) {
    return null;
  }

  return (
    <section
      id="personalized-news"
      className="border-b border-slate-200 bg-slate-50 px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-cyan-700 ring-1 ring-cyan-100">
              <Sparkles className="h-4 w-4" />
              <span>For your profile</span>
            </div>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Updates matched to {profile.schoolName || "your school"}
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
              Showing news, opportunities, and scholarships around{" "}
              {[profile.course, profile.schoolName].filter(Boolean).join(" at ")}.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="mt-6 flex min-h-40 items-center justify-center rounded-[1.5rem] border border-slate-200 bg-white">
            <LoaderCircle className="h-7 w-7 animate-spin text-cyan-700" />
          </div>
        ) : posts.length ? (
          <div className="mt-6 space-y-5">
            {posts.slice(0, 3).map((post, index) => (
              <StoryListItem key={post.id} post={post} index={index} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-[1.5rem] border border-dashed border-slate-300 bg-white p-6 text-sm font-semibold text-slate-500">
            No matched stories yet. General updates continue below.
          </div>
        )}
      </div>
    </section>
  );
}
