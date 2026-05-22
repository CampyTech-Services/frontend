import { useEffect, useMemo, useState } from "react";
import { Bookmark, ChevronRight, LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import { useSavedBlogs } from "@/shared/hooks/useSavedBlogs";
import { getHomepageBlogs } from "../services/homeApi";
import { StoryListItem } from "../ui/StoryListItem";

export function SavedStoriesPage() {
  useDocumentTitle("Saved Stories | CampyTech Gist");
  const { savedIds, savedBlogs, savedCount } = useSavedBlogs();
  const [livePosts, setLivePosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const savedIdList = useMemo(() => Array.from(savedIds), [savedIds]);

  useEffect(() => {
    let isMounted = true;

    getHomepageBlogs(1, 100)
      .then((posts) => {
        if (isMounted) {
          setLivePosts(posts);
        }
      })
      .catch(() => {
        if (isMounted) {
          setLivePosts([]);
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const savedPosts = useMemo(() => {
    const liveById = new Map(livePosts.map((post) => [post.id, post]));
    const snapshotsById = new Map(savedBlogs.map((post) => [post.id, post]));

    return savedIdList
      .map((id) => liveById.get(id) || snapshotsById.get(id))
      .filter(Boolean);
  }, [livePosts, savedBlogs, savedIdList]);

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)] sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-cyan-50 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-cyan-700">
                <Bookmark className="h-4 w-4" />
                <span>Saved Library</span>
              </div>
              <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
                Stories you saved for later
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
                Keep admission guides, scholarship updates, and important
                campus news in one place while you decide your next move.
              </p>
            </div>
            <Link
              to="/"
              className="inline-flex w-fit items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700"
            >
              <span>Back to newsroom</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 rounded-[1.5rem] border border-slate-200 bg-slate-50 px-5 py-4 text-sm font-semibold text-slate-600">
            {savedCount} {savedCount === 1 ? "story" : "stories"} saved on
            this device.
          </div>
        </section>

        {loading ? (
          <div className="mt-8 flex min-h-[16rem] items-center justify-center rounded-[2rem] border border-slate-200 bg-white">
            <div className="text-center">
              <LoaderCircle className="mx-auto h-8 w-8 animate-spin text-cyan-700" />
              <p className="mt-3 text-sm font-semibold text-slate-500">
                Loading saved stories...
              </p>
            </div>
          </div>
        ) : savedPosts.length ? (
          <div className="mt-8 space-y-6">
            {savedPosts.map((post, index) => (
              <StoryListItem key={post.id} post={post} index={index} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-[2rem] border border-dashed border-slate-300 bg-white p-8 text-center">
            <Bookmark className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-4 text-2xl font-black text-slate-950">
              No saved stories yet
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-600">
              Tap the bookmark icon on any story to keep it here for quick
              reference.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
