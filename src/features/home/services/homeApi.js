import { apiClient } from "@/shared/utils/client";
import {
  extractCollectionFromResponse,
  extractSingleFromResponse,
  normalizeBlogDetail,
  normalizeHomePosts,
} from "../utils/postNormalizer";

const listEndpointCandidates = [
  import.meta.env.VITE_PUBLIC_BLOG_ENDPOINT,
  "/api/blog/published",
].filter(Boolean);

const searchEndpointCandidates = [
  import.meta.env.VITE_PUBLIC_BLOG_SEARCH_ENDPOINT,
  "/api/blog/search",
].filter(Boolean);

function resolveDetailEndpoint(template, slug) {
  if (template.includes(":slug")) {
    return template.replace(":slug", slug);
  }

  if (template.includes("{slug}")) {
    return template.replace("{slug}", slug);
  }

  if (template.includes("[slug]")) {
    return template.replace("[slug]", slug);
  }

  return template.endsWith("/") ? `${template}${slug}` : `${template}/${slug}`;
}

function extractPaginationMeta(data, requestedPage, requestedLimit, itemCount) {
  const meta = data?.meta || data?.pagination || data || {};
  const total = Number(meta.total ?? meta.totalItems ?? meta.count);
  const page = Number(meta.page ?? requestedPage);
  const limit = Number(meta.limit ?? meta.perPage ?? requestedLimit);
  const totalPages = Number(
    meta.totalPages ?? meta.pages ?? (Number.isFinite(total) && limit > 0
      ? Math.ceil(total / limit)
      : 0),
  );
  const hasNextPage =
    typeof meta.hasNextPage === "boolean"
      ? meta.hasNextPage
      : Number.isFinite(totalPages) && totalPages > 0
        ? page < totalPages
        : itemCount === requestedLimit;

  return {
    total: Number.isFinite(total) ? total : itemCount,
    page: Number.isFinite(page) && page > 0 ? page : requestedPage,
    limit: Number.isFinite(limit) && limit > 0 ? limit : requestedLimit,
    totalPages:
      Number.isFinite(totalPages) && totalPages > 0 ? totalPages : undefined,
    hasNextPage,
  };
}

export async function getHomepageBlogsPage(page = 1, limit = 50) {
  let lastError = null;
  const params = {
    page,
    limit,
    limt: limit,
  };

  for (const endpoint of listEndpointCandidates) {
    try {
      const response = await apiClient.get(endpoint, {
        params,
      });
      const { found, items } = extractCollectionFromResponse(response.data);

      if (!found) {
        continue;
      }

      const posts = normalizeHomePosts(items);

      return {
        posts,
        ...extractPaginationMeta(response.data, page, limit, posts.length),
      };
    } catch (error) {
      lastError = error;
    }
  }

  throw (
    lastError ?? new Error("Unable to load homepage blogs from the backend.")
  );
}

export async function getHomepageBlogs(page = 1, limit = 50) {
  const result = await getHomepageBlogsPage(page, limit);
  return result.posts;
}

export async function searchHomepageBlogs(
  { query = "", categorySlug = "", categoryId = "", page = 1, limit = 50 },
  config = {},
) {
  let lastError = null;
  const params = {
    page,
    limit,
    ...(query ? { q: query } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(categorySlug && categorySlug !== "all" ? { categorySlug } : {}),
  };

  for (const endpoint of searchEndpointCandidates) {
    try {
      const response = await apiClient.get(endpoint, {
        ...config,
        params: {
          ...(config.params || {}),
          ...params,
        },
      });
      const { found, items } = extractCollectionFromResponse(response.data);

      if (!found) {
        continue;
      }

      return normalizeHomePosts(items);
    } catch (error) {
      lastError = error;

      if (config.signal?.aborted) {
        throw error;
      }
    }
  }

  throw lastError ?? new Error("Unable to search blogs from the backend.");
}

export async function recordBlogView(slug) {
  if (!slug) {
    return null;
  }

  const response = await apiClient.post("/api/blog/view", {
    slug,
  });

  return response.data;
}

export async function getBlogPostBySlug(slug) {
  const detailEndpointCandidates = [
    import.meta.env.VITE_PUBLIC_BLOG_DETAIL_ENDPOINT,
    "/api/blog/slug/:slug",
    "/api/blog/:slug",
    "/api/blogs/:slug",
  ].filter(Boolean);

  let lastError = null;

  for (const endpointTemplate of detailEndpointCandidates) {
    try {
      const response = await apiClient.get(
        resolveDetailEndpoint(endpointTemplate, slug),
      );
      const { found, item } = extractSingleFromResponse(response.data);

      if (!found || !item) {
        continue;
      }

      return normalizeBlogDetail(item);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError ?? new Error("Unable to load blog details from the backend.");
}

export async function submitFeatureFeedback(payload) {
  const response = await apiClient.post("/feedback", payload);
  return response.data;
}

export async function getPublishedCourses() {
  const response = await apiClient.get("/courses", {
    params: {
      page: 1,
      limit: 20,
    },
  });
  const { found, items } = extractCollectionFromResponse(response.data);
  return found ? items : [];
}
