import { useCallback, useEffect, useState } from "react";

const SAVED_BLOG_IDS_KEY = "campytech-saved-blog-ids";
const SAVED_BLOGS_KEY = "campytech-saved-blogs";

function readSavedBlogIds() {
  if (typeof window === "undefined") {
    return new Set();
  }

  try {
    const raw = window.localStorage.getItem(SAVED_BLOG_IDS_KEY);
    const saved = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(saved) ? saved : []);
  } catch {
    return new Set();
  }
}

function writeSavedBlogIds(ids) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const payload = Array.from(ids);
    window.localStorage.setItem(SAVED_BLOG_IDS_KEY, JSON.stringify(payload));
  } catch {
    // ignore write errors
  }
}

function readSavedBlogs() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(SAVED_BLOGS_KEY);
    const saved = raw ? JSON.parse(raw) : [];
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function writeSavedBlogs(blogs) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(SAVED_BLOGS_KEY, JSON.stringify(blogs));
  } catch {
    // ignore write errors
  }
}

function createSavedSnapshot(blog) {
  if (!blog || typeof blog !== "object") {
    return null;
  }

  return {
    id: blog.id,
    slug: blog.slug,
    title: blog.title,
    excerpt: blog.excerpt,
    image: blog.image,
    category: blog.category,
    categoryLabel: blog.categoryLabel,
    author: blog.author,
    publishedAt: blog.publishedAt,
    readTimeMinutes: blog.readTimeMinutes,
    views: blog.views,
    savedAt: new Date().toISOString(),
  };
}

export function useSavedBlogs() {
  const [savedIds, setSavedIds] = useState(() => readSavedBlogIds());
  const [savedBlogs, setSavedBlogs] = useState(() => readSavedBlogs());

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key !== SAVED_BLOG_IDS_KEY && event.key !== SAVED_BLOGS_KEY) {
        return;
      }

      setSavedIds(readSavedBlogIds());
      setSavedBlogs(readSavedBlogs());
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const toggleSavedBlog = useCallback((blogOrId) => {
    const id =
      typeof blogOrId === "object" && blogOrId !== null
        ? blogOrId.id
        : blogOrId;
    const snapshot = createSavedSnapshot(blogOrId);

    if (!id) {
      return;
    }

    setSavedIds((current) => {
      const next = new Set(current);
      const nextSavedBlogs = readSavedBlogs().filter((blog) => blog.id !== id);

      if (next.has(id)) {
        next.delete(id);
      } else if (snapshot) {
        next.add(id);
        nextSavedBlogs.unshift(snapshot);
      } else {
        next.add(id);
      }

      writeSavedBlogIds(next);
      writeSavedBlogs(nextSavedBlogs);
      setSavedBlogs(nextSavedBlogs);
      return next;
    });
  }, []);

  return {
    savedIds,
    savedBlogs,
    toggleSavedBlog,
    isSavedBlog: (id) => savedIds.has(id),
    savedCount: savedIds.size,
  };
}
