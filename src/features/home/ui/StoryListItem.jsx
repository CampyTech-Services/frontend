import { useState } from "react";
import { Bookmark, CalendarDays, Eye, Share2 } from "lucide-react";
import { Link } from "react-router-dom";
import { HighlightedText } from "./HighlightedText";
import { formatArticleDate, formatViews } from "../utils/formatters";
import { ShareBlogModal } from "./ShareBlogModal";
import { useSavedBlogs } from "@/shared/hooks/useSavedBlogs";
import { BlogImage } from "./BlogImage";

export function StoryListItem({ post, highlightQuery, index = 0 }) {
  const { savedIds, toggleSavedBlog } = useSavedBlogs();
  const [isShareOpen, setIsShareOpen] = useState(false);
  const isSaved = savedIds.has(post.id);
  return (
    <article
      className="group animate-fade-up overflow-hidden rounded-[1.75rem] bg-white shadow-[0_18px_40px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/70 transition hover:-translate-y-0.5 hover:shadow-[0_24px_60px_rgba(14,116,144,0.12)]"
      style={{ animationDelay: `${Math.min(index, 8) * 90}ms` }}
    >
      <div className="md:flex">
        <div className="relative h-56 overflow-hidden md:h-auto md:w-72 lg:w-80">
          <Link to={`/blog/${post.slug}`} className="block h-full">
            <BlogImage
              src={post.image}
              alt={post.title}
              className="h-full w-full"
              imageClassName="transition duration-500 group-hover:scale-105"
              loading="lazy"
              decoding="async"
            />
          </Link>
          <span className="absolute left-4 top-4 rounded-full bg-cyan-600 px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-white">
            {post.categoryLabel || post.category}
          </span>
        </div>
        <div className="flex flex-1 flex-col justify-between p-6">
          <div>
            <Link to={`/blog/${post.slug}`}>
              <h3 className="text-2xl font-black leading-tight text-slate-950 transition group-hover:text-cyan-700">
                <HighlightedText text={post.title} query={highlightQuery} />
              </h3>
            </Link>
            <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
              <HighlightedText text={post.excerpt} query={highlightQuery} />
            </p>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="h-4 w-4" />
                <span>{formatArticleDate(post.publishedAt)}</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <Eye className="h-4 w-4" />
                <span>{formatViews(post.views)}</span>
              </span>
              <span>{post.readTimeMinutes} min read</span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to={`/blog/${post.slug}`}
                className="rounded-full px-4 py-2 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-50"
              >
                Read Story
              </Link>
              <button
                type="button"
                onClick={() => setIsShareOpen(true)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-cyan-200 hover:text-cyan-700"
                aria-label="Share article"
              >
                <Share2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => toggleSavedBlog(post)}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full border px-2 transition ${
                  isSaved
                    ? "border-cyan-200 bg-cyan-50 text-cyan-700"
                    : "border-slate-200 text-slate-500 hover:border-cyan-200 hover:text-cyan-700"
                }`}
                aria-label="Bookmark article"
                aria-pressed={isSaved}
              >
                <Bookmark className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
      <ShareBlogModal
        isOpen={isShareOpen}
        post={post}
        onClose={() => setIsShareOpen(false)}
      />
    </article>
  );
}
