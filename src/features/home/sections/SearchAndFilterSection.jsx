import { ArrowUpRight, Search, X } from "lucide-react";

const searchSuggestions = [
  "Admission list",
  "Scholarships",
  "JAMB update",
  "NYSC mobilization",
];

export function SearchAndFilterSection({
  searchTerm,
  activeCategory,
  activeFilters,
  activeFilterCount,
  resultCount,
  isPending,
  isSearchingBackend,
  searchError,
  hasActiveFilters,
  onOpenSearch,
  onSearchChange,
  onSearchSuggestionSelect,
  onClearSearch,
  onClearFilter,
  onResetFilters,
}) {
  return (
    <section className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div data-tutorial-id="search-bar" className="text-center">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-cyan-700">
            CampyTech Search
          </p>
          <label className="mx-auto mt-5 flex max-w-3xl items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-3 text-left shadow-[0_18px_60px_rgba(15,23,42,0.08)] transition focus-within:border-cyan-300 focus-within:ring-4 focus-within:ring-cyan-100">
            <Search className="h-5 w-5 shrink-0 text-slate-400" />
            <input
              type="search"
              value={searchTerm}
              onChange={onSearchChange}
              placeholder="Search CampyTech for admission, scholarship, JAMB..."
              className="min-w-0 flex-1 border-none bg-transparent text-base text-slate-950 outline-none placeholder:text-slate-400"
            />
            {searchTerm ? (
              <button
                type="button"
                onClick={onClearSearch}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-cyan-700"
            >
              <span>{isPending ? "Searching" : "Search"}</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </label>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {searchSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => onSearchSuggestionSelect(suggestion)}
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-700"
              >
                {suggestion}
              </button>
            ))}
          </div>

          <div
            data-tutorial-id="category-filter"
            className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm text-slate-500"
          >
            <span>
              {resultCount} {resultCount === 1 ? "story" : "stories"} found
            </span>
            <span className="text-slate-300">/</span>
            <span>{activeCategory?.name || "All news"}</span>
            {isSearchingBackend ? (
              <>
                <span className="text-slate-300">/</span>
                <span className="font-semibold text-cyan-700">
                  checking backend
                </span>
              </>
            ) : null}
            {searchError ? (
              <>
                <span className="text-slate-300">/</span>
                <span className="font-semibold text-amber-700">
                  showing local matches
                </span>
              </>
            ) : null}
          </div>

          {hasActiveFilters ? (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {activeFilters.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() =>
                    filter.id === "search"
                      ? onClearSearch()
                      : onClearFilter(filter.id)
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-200"
                >
                  <span>{filter.label}</span>
                  <X className="h-3 w-3" />
                </button>
              ))}
              {activeFilterCount > 1 ? (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="rounded-full px-3 py-1.5 text-xs font-black uppercase tracking-[0.14em] text-cyan-700 hover:bg-cyan-50"
                >
                  Reset
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
