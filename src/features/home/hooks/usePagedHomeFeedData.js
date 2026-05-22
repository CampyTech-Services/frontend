import { useCallback, useEffect, useState } from "react";
import { blogPosts as fallbackPosts } from "../data/blogPosts";
import { getHomepageBlogsPage } from "../services/homeApi";
import { normalizeHomePosts } from "../utils/postNormalizer";

function getErrorMessage(error) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unable to load more stories from the backend.";
}

export function usePagedHomeFeedData({ initialLimit = 10 } = {}) {
  const [page, setPage] = useState(1);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [usingFallbackData, setUsingFallbackData] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [totalPages, setTotalPages] = useState(undefined);
  const [totalStories, setTotalStories] = useState(undefined);

  const fetchPage = useCallback(
    async (nextPage) => {
      setLoading(true);
      setError("");

      try {
        const result = await getHomepageBlogsPage(nextPage, initialLimit);

        setPosts(result.posts);
        setHasMore(Boolean(result.hasNextPage));
        setTotalPages(result.totalPages);
        setTotalStories(result.total);
        setUsingFallbackData(false);
      } catch (fetchError) {
        if (nextPage === 1) {
          setPosts(normalizeHomePosts(fallbackPosts).slice(0, initialLimit));
          setHasMore(false);
          setTotalPages(1);
          setTotalStories(fallbackPosts.length);
          setUsingFallbackData(true);
        }

        setError(getErrorMessage(fetchError));
      } finally {
        setLoading(false);
      }
    },
    [initialLimit],
  );

  useEffect(() => {
    fetchPage(page);
    return undefined;
  }, [fetchPage, page]);

  const loadNextPage = useCallback(() => {
    if (!hasMore || loading) {
      return;
    }

    setPage((currentPage) => currentPage + 1);
  }, [hasMore, loading]);

  const loadPreviousPage = useCallback(() => {
    if (page <= 1 || loading) {
      return;
    }

    setPage((currentPage) => Math.max(1, currentPage - 1));
  }, [loading, page]);

  return {
    posts,
    hasMore,
    currentPage: page,
    totalPages,
    totalStories,
    loadNextPage,
    loadPreviousPage,
    hasPreviousPage: page > 1,
    loading,
    error,
    usingFallbackData,
  };
}
