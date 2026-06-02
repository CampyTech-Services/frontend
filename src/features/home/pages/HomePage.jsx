import { useEffect, useState } from "react";
import { BreakingNewsSection } from "../sections/BreakingNewsSection";
import { EditorialSection } from "../sections/EditorialSection";
import { HomeFeatureShowcase } from "../sections/HomeFeatureShowcase";
import { PersonalizedNewsSection } from "../sections/PersonalizedNewsSection";
import { SearchAndFilterSection } from "../sections/SearchAndFilterSection";
import { StudentPlatformSection } from "../sections/StudentPlatformSection";
import { useBlogFilters } from "../hooks/useBlogFilters";
import { useHomeFeedData } from "../hooks/useHomeFeedData";
import { usePagedHomeFeedData } from "../hooks/usePagedHomeFeedData";
import { useHomeTutorial } from "../hooks/useHomeTutorial";
import { FeedStatusBanner } from "../ui/FeedStatusBanner";
import { HomeTutorialOverlay } from "../ui/HomeTutorialOverlay";
import { NewsSearchModal } from "../ui/NewsSearchModal";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import { useStudentPlatformStatus } from "@/shared/hooks/useStudentPlatformStatus";
import { getNewsletterPreferences } from "@/shared/utils/newsletterPreferences";
import {
  getStudentProfile,
  getStudentToken,
} from "../services/studentPortalApi";
import { searchHomepageBlogs } from "../services/homeApi";

export function HomePage() {
  useDocumentTitle("CampyTech Gist | Education News and Opportunities");
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [studentProfile, setStudentProfile] = useState(null);
  const [personalizedPosts, setPersonalizedPosts] = useState([]);
  const [personalizedLoading, setPersonalizedLoading] = useState(false);
  const savedNewsletterPreferences = useState(() =>
    getNewsletterPreferences(),
  )[0];
  const { posts, categories, loading, error, usingFallbackData } =
    useHomeFeedData();
  const { enabled: isStudentPlatformEnabled } = useStudentPlatformStatus();
  const {
    posts: pagedFeedPosts,
    currentPage: feedPage,
    hasMore: hasMoreFeedPages,
    hasPreviousPage: hasPreviousFeedPage,
    totalPages: feedTotalPages,
    totalStories: feedTotalStories,
    loadNextPage,
    loadPreviousPage,
    loading: feedLoading,
  } = usePagedHomeFeedData({
    initialLimit: 10,
  });
  const {
    showTutorial,
    tutorialStep,
    tutorialSteps,
    setTutorialStep,
    nextStep,
    previousStep,
    completeTutorial,
    restartTutorial,
  } = useHomeTutorial({
    ready: !loading,
  });

  useEffect(() => {
    let isMounted = true;

    async function loadPersonalizedNews() {
      if (!getStudentToken()) {
        return;
      }

      try {
        const profile = await getStudentProfile();
        if (!isMounted) return;
        setStudentProfile(profile);

        const query = [
          profile.schoolName,
          profile.course,
          "scholarship",
          "opportunity",
          "admission",
        ]
          .filter(Boolean)
          .join(" ");

        if (!query.trim()) {
          return;
        }

        setPersonalizedLoading(true);
        const matchedPosts = await searchHomepageBlogs({
          query,
          page: 1,
          limit: 6,
        });

        if (isMounted) {
          setPersonalizedPosts(matchedPosts);
        }
      } catch {
        if (isMounted) {
          setPersonalizedPosts([]);
        }
      } finally {
        if (isMounted) {
          setPersonalizedLoading(false);
        }
      }
    }

    loadPersonalizedNews();

    return () => {
      isMounted = false;
    };
  }, []);

  const {
    searchTerm,
    selectedCategory,
    selectedPeriod,
    selectedReadTime,
    sortBy,
    activeCategory,
    activeFilters,
    activeFilterCount,
    categoryOptions,
    feedCategoryOptions,
    featuredPost,
    listPosts,
    searchResults,
    searchError,
    breakingPosts,
    trendingPosts,
    resultCount,
    isPending,
    isSearchingBackend,
    hasActiveFilters,
    handleCategoryChange,
    handlePeriodChange,
    handleReadTimeChange,
    handleSortChange,
    handleSearchChange,
    applySearchTerm,
    clearFilter,
    clearSearch,
    resetFilters,
    periodOptions,
    readTimeOptions,
    sortOptions,
    selectedPeriodOption,
    selectedReadTimeOption,
    selectedSortOption,
  } = useBlogFilters({
    posts,
    categories,
    initialCategory: savedNewsletterPreferences.categoryId,
    initialSchool: savedNewsletterPreferences.school,
  });

  function openSearchModal() {
    setIsSearchModalOpen(true);
  }

  function closeSearchModal() {
    setIsSearchModalOpen(false);
  }

  function handleSearchSuggestionSelect(value) {
    applySearchTerm(value);
    openSearchModal();
  }

  const visibleFeedPosts = pagedFeedPosts.filter(
    (post) => post.id !== featuredPost?.id,
  );

  function handleCategorySearch(categoryId) {
    handleCategoryChange(categoryId);
    openSearchModal();
  }

  return (
    <>
      <HomeFeatureShowcase
        isStudentPlatformEnabled={isStudentPlatformEnabled}
      />
      <BreakingNewsSection posts={breakingPosts} />
      <FeedStatusBanner
        loading={loading}
        error={error}
        usingFallbackData={usingFallbackData}
      />
      <HomeTutorialOverlay
        showTutorial={showTutorial}
        tutorialStep={tutorialStep}
        tutorialSteps={tutorialSteps}
        onSetStep={setTutorialStep}
        onNext={nextStep}
        onPrevious={previousStep}
        onSkip={completeTutorial}
        onRestart={restartTutorial}
      />
      <SearchAndFilterSection
        searchTerm={searchTerm}
        activeCategory={activeCategory}
        activeFilters={activeFilters}
        activeFilterCount={activeFilterCount}
        resultCount={resultCount}
        isPending={isPending}
        isSearchingBackend={isSearchingBackend}
        searchError={searchError}
        hasActiveFilters={hasActiveFilters}
        selectedPeriodOption={selectedPeriodOption}
        selectedReadTimeOption={selectedReadTimeOption}
        selectedSortOption={selectedSortOption}
        onOpenSearch={openSearchModal}
        onSearchChange={handleSearchChange}
        onSearchSuggestionSelect={handleSearchSuggestionSelect}
        onClearSearch={clearSearch}
        onClearFilter={clearFilter}
        onResetFilters={resetFilters}
      />
      <NewsSearchModal
        isOpen={isSearchModalOpen}
        searchTerm={searchTerm}
        activeCategory={activeCategory}
        activeFilters={activeFilters}
        activeFilterCount={activeFilterCount}
        resultCount={resultCount}
        results={searchResults}
        isPending={isPending}
        isSearchingBackend={isSearchingBackend}
        searchError={searchError}
        categories={categoryOptions}
        selectedCategory={selectedCategory}
        selectedPeriod={selectedPeriod}
        selectedReadTime={selectedReadTime}
        sortBy={sortBy}
        hasActiveFilters={hasActiveFilters}
        periodOptions={periodOptions}
        readTimeOptions={readTimeOptions}
        sortOptions={sortOptions}
        selectedPeriodOption={selectedPeriodOption}
        selectedReadTimeOption={selectedReadTimeOption}
        selectedSortOption={selectedSortOption}
        onClose={closeSearchModal}
        onSearchChange={handleSearchChange}
        onCategoryChange={handleCategoryChange}
        onPeriodChange={handlePeriodChange}
        onReadTimeChange={handleReadTimeChange}
        onSortChange={handleSortChange}
        onSearchSuggestionSelect={applySearchTerm}
        onClearSearch={clearSearch}
        onClearFilter={clearFilter}
        onResetFilters={resetFilters}
      />
      {isStudentPlatformEnabled ? <StudentPlatformSection /> : null}
      <PersonalizedNewsSection
        profile={studentProfile}
        posts={personalizedPosts}
        loading={personalizedLoading}
      />
      <EditorialSection
        featuredPost={featuredPost}
        posts={visibleFeedPosts}
        trendingPosts={trendingPosts}
        categories={feedCategoryOptions}
        onCategoryChange={handleCategorySearch}
        onNextPage={hasMoreFeedPages ? loadNextPage : undefined}
        onPreviousPage={hasPreviousFeedPage ? loadPreviousPage : undefined}
        currentPage={feedPage}
        totalPages={feedTotalPages}
        totalStories={feedTotalStories}
        isPageLoading={feedLoading}
      />
    </>
  );
}
