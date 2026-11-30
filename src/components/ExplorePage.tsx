import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  RotateCcw, 
  Globe, 
  Clock, 
  ArrowUpRight, 
  Bookmark, 
  Filter, 
  Sparkles, 
  BookOpen, 
  Compass,
  ArrowRight,
  TrendingUp,
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';
import { Article, CATEGORIES, COUNTRIES, CONTINENTS, UserProfile } from '../types';
import ArticleCard from './ArticleCard';

interface ExplorePageProps {
  articles: Article[];
  currentUser: UserProfile | null;
  onSelectArticle: (id: string) => void;
  onWriteEssay: () => void;
  onToggleBookmark: (articleId: string) => void;
  initialCategory?: string;
}

export default function ExplorePage({
  articles,
  currentUser,
  onSelectArticle,
  onWriteEssay,
  onToggleBookmark,
  initialCategory = ''
}: ExplorePageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedContinent, setSelectedContinent] = useState<string>('All');
  const [selectedCountry, setSelectedCountry] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'popular' | 'reading-time'>('newest');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  // Filter public articles or user's own articles
  const availableArticles = useMemo(() => {
    return articles.filter((article) => {
      const isAuthor = currentUser && article.authorId === currentUser.uid;
      const isPublic = article.status === 'Published';
      if (!isPublic && !isAuthor && currentUser?.role !== 'admin') {
        return false;
      }
      return true;
    });
  }, [articles, currentUser]);

  // Apply filters
  const filteredArticles = useMemo(() => {
    return availableArticles.filter((article) => {
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = article.title.toLowerCase().includes(q);
        const matchesAuthor = article.authorName.toLowerCase().includes(q);
        const matchesSummary = article.summary.toLowerCase().includes(q);
        const matchesSchool = (article.authorSchool || '').toLowerCase().includes(q);
        const matchesTags = article.tags.some((tag) => tag.toLowerCase().includes(q));
        if (!matchesTitle && !matchesAuthor && !matchesSummary && !matchesSchool && !matchesTags) {
          return false;
        }
      }

      // Category
      if (selectedCategory && article.category !== selectedCategory) {
        return false;
      }

      // Continent filter
      if (selectedContinent !== 'All') {
        const continentObj = CONTINENTS.find(c => c.name === selectedContinent);
        if (continentObj && !continentObj.countries.includes(article.authorCountry)) {
          return false;
        }
      }

      // Country filter
      if (selectedCountry !== 'All' && article.authorCountry !== selectedCountry) {
        return false;
      }

      // Type filter
      if (selectedType !== 'all' && (article.type || 'article') !== selectedType) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'newest') {
        return (b.createdAt || 0) - (a.createdAt || 0);
      }
      if (sortBy === 'popular') {
        const aReacts = a.reactions ? Object.values(a.reactions).reduce((acc, v) => acc + (v || 0), 0) : 0;
        const bReacts = b.reactions ? Object.values(b.reactions).reduce((acc, v) => acc + (v || 0), 0) : 0;
        return bReacts - aReacts;
      }
      if (sortBy === 'reading-time') {
        return (a.readingTime || 1) - (b.readingTime || 1);
      }
      return 0;
    });
  }, [availableArticles, searchQuery, selectedCategory, selectedContinent, selectedCountry, selectedType, sortBy]);

  // Featured story (lead article when no search/filters, or top match)
  const featuredArticle = filteredArticles[0];
  const regularArticles = filteredArticles.slice(1);

  // Count per category
  const categoryCounts = useMemo(() => {
    const counts: { [cat: string]: number } = {};
    CATEGORIES.forEach(c => { counts[c] = 0; });
    availableArticles.forEach(a => {
      if (counts[a.category] !== undefined) {
        counts[a.category]++;
      }
    });
    return counts;
  }, [availableArticles]);

  const activeFiltersCount = (selectedCategory ? 1 : 0) + 
    (selectedContinent !== 'All' ? 1 : 0) + 
    (selectedCountry !== 'All' ? 1 : 0) + 
    (selectedType !== 'all' ? 1 : 0) + 
    (searchQuery ? 1 : 0);

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedContinent('All');
    setSelectedCountry('All');
    setSelectedType('all');
    setSortBy('newest');
  };

  return (
    <div className="min-h-screen bg-[#fdfcf0] dark:bg-[#141210] text-[#1a1a1a] dark:text-[#eee9df] selection:bg-[#fcdcb6] selection:text-[#3d2517] transition-colors duration-250">
      
      {/* 1. EDITORIAL INTRO HERO */}
      <section className="relative border-b border-[#e1d8c6] dark:border-[#3b332b] bg-[#faf7f2] dark:bg-[#191613] pt-12 pb-14 px-4 sm:px-6 lg:px-10 xl:px-12 overflow-hidden">
        {/* Subtle decorative geometric arcs */}
        <svg 
          className="pointer-events-none absolute right-0 top-0 h-full w-96 text-[#a03818]/[0.04] dark:text-[#f1a184]/[0.05]" 
          viewBox="0 0 400 400" 
          fill="none" 
          aria-hidden="true"
        >
          <circle cx="350" cy="80" r="180" stroke="currentColor" strokeWidth="1" />
          <circle cx="350" cy="80" r="240" stroke="currentColor" strokeWidth="1" strokeDasharray="4 8" />
          <circle cx="350" cy="80" r="300" stroke="currentColor" strokeWidth="1" />
        </svg>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#e1d8c6]/70 dark:border-[#3b332b]">
            <div className="max-w-3xl space-y-3">
              <span className="font-platform-sans text-[11px] font-bold uppercase tracking-[0.22em] text-[#a03818] dark:text-[#f1a184] flex items-center gap-2">
                <Compass className="w-3.5 h-3.5" />
                <span>The Global Student Archive</span>
              </span>
              <h1 className="font-platform-serif text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-[#2b241c] dark:text-[#f4ede2] leading-[1.08]">
                Explore perspectives from <br />
                <span className="italic font-normal text-[#a03818] dark:text-[#f1a184]">classrooms around the world.</span>
              </h1>
              <p className="font-platform-sans text-sm sm:text-base text-[#716659] dark:text-[#c7bbaa] max-w-2xl leading-relaxed pt-1">
                Discover authentic essays, personal reflections, and investigative pieces written and reviewed by secondary and university students globally.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                onClick={onWriteEssay}
                className="font-platform-sans inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#a03818] hover:bg-[#852c11] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-sm active:scale-95 cursor-pointer dark:bg-[#f1a184] dark:text-[#1a1a1a] dark:hover:bg-[#e89070]"
              >
                <span>Share Your Story</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* SEARCH & DISCOVERY BAR */}
          <div className="mt-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            
            {/* Search Input Box */}
            <div className="relative flex-1 max-w-2xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b7b68] dark:text-[#b6a894]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by topic, thesis, author name, school, or keyword..."
                className="font-platform-sans w-full bg-white dark:bg-[#211d18] border border-[#e1d8c6] dark:border-[#3b332b] rounded-full pl-11 pr-10 py-3 text-xs sm:text-sm text-[#2b241c] dark:text-[#f4ede2] placeholder:text-[#9e907d] dark:placeholder:text-[#807565] focus:outline-none focus:ring-2 focus:ring-[#a03818]/30 dark:focus:ring-[#f1a184]/30 shadow-xs transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[#8b7b68] hover:text-[#2b241c] dark:hover:text-[#f4ede2] p-1"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Quick Sort Dropdown & Filter Toggle */}
            <div className="flex items-center gap-2.5 shrink-0 self-end md:self-auto">
              <div className="flex items-center gap-2 bg-white dark:bg-[#211d18] border border-[#e1d8c6] dark:border-[#3b332b] rounded-full px-3.5 py-2 text-xs shadow-xs">
                <span className="font-platform-sans text-[10px] uppercase font-bold text-[#8b7b68] dark:text-[#b6a894]">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="font-platform-sans bg-transparent text-xs font-semibold text-[#2b241c] dark:text-[#f4ede2] focus:outline-none cursor-pointer"
                >
                  <option value="newest" className="dark:bg-[#211d18]">Recently Published</option>
                  <option value="popular" className="dark:bg-[#211d18]">Most Applauded</option>
                  <option value="reading-time" className="dark:bg-[#211d18]">Shortest Reads</option>
                </select>
              </div>

              <button
                onClick={() => setShowFiltersMobile(!showFiltersMobile)}
                className={`md:hidden flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-bold uppercase tracking-wider transition-colors ${
                  activeFiltersCount > 0 
                    ? 'bg-[#a03818] text-white border-[#a03818]' 
                    : 'bg-white dark:bg-[#211d18] border-[#e1d8c6] dark:border-[#3b332b] text-[#2b241c] dark:text-[#f4ede2]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters {activeFiltersCount > 0 ? `(${activeFiltersCount})` : ''}</span>
              </button>
            </div>

          </div>

          {/* CATEGORY HORIZONTAL SCROLLER */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none select-none">
            <button
              onClick={() => setSelectedCategory('')}
              className={`font-platform-sans shrink-0 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                selectedCategory === ''
                  ? 'bg-[#2b241c] text-white dark:bg-[#f4ede2] dark:text-[#1a1a1a] shadow-sm'
                  : 'bg-white/80 dark:bg-[#211d18] text-[#716659] dark:text-[#c7bbaa] border border-[#e1d8c6] dark:border-[#3b332b] hover:border-[#a03818] dark:hover:border-[#f1a184]'
              }`}
            >
              All Subjects ({availableArticles.length})
            </button>

            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              const count = categoryCounts[cat] || 0;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(isSelected ? '' : cat)}
                  className={`font-platform-sans shrink-0 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#a03818] text-white dark:bg-[#f1a184] dark:text-[#1a1a1a] shadow-sm'
                      : 'bg-white/80 dark:bg-[#211d18] text-[#716659] dark:text-[#c7bbaa] border border-[#e1d8c6] dark:border-[#3b332b] hover:border-[#a03818] dark:hover:border-[#f1a184]'
                  }`}
                >
                  {cat} {count > 0 && <span className="opacity-70 ml-1">({count})</span>}
                </button>
              );
            })}
          </div>

        </div>
      </section>

      {/* 2. SECONDARY FILTER STRIP (Continents, Types, Active Filter Badges) */}
      <section className={`border-b border-[#e1d8c6] dark:border-[#3b332b] bg-[#f6f1e7] dark:bg-[#141210] py-3.5 px-4 sm:px-6 lg:px-10 xl:px-12 ${showFiltersMobile ? 'block' : 'hidden md:block'}`}>
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Continent Filter */}
            <div className="flex items-center gap-1.5 font-platform-sans">
              <span className="text-[#8b7b68] dark:text-[#b6a894] font-bold uppercase text-[10px] tracking-wider">Region:</span>
              <div className="flex flex-wrap items-center gap-1">
                {['All', 'North America', 'Europe', 'Asia', 'Africa', 'Oceania', 'South America'].map((region) => (
                  <button
                    key={region}
                    onClick={() => setSelectedContinent(region)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                      selectedContinent === region
                        ? 'bg-[#2b241c] text-white dark:bg-[#f4ede2] dark:text-[#1a1a1a] font-bold'
                        : 'text-[#716659] dark:text-[#c7bbaa] hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    {region}
                  </button>
                ))}
              </div>
            </div>

            <span className="hidden lg:inline text-stone-300 dark:text-stone-700">|</span>

            {/* Publication Format Filter */}
            <div className="flex items-center gap-1.5 font-platform-sans">
              <span className="text-[#8b7b68] dark:text-[#b6a894] font-bold uppercase text-[10px] tracking-wider">Format:</span>
              <div className="flex items-center gap-1">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'essay', label: 'Essays' },
                  { id: 'blog', label: 'Reflections' },
                  { id: 'article', label: 'Articles' }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedType(t.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                      selectedType === t.id
                        ? 'bg-[#2b241c] text-white dark:bg-[#f4ede2] dark:text-[#1a1a1a] font-bold'
                        : 'text-[#716659] dark:text-[#c7bbaa] hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Active Status & Reset Action */}
          <div className="flex items-center gap-3">
            <span className="font-platform-sans text-xs text-[#716659] dark:text-[#c7bbaa]">
              Showing <strong className="text-[#2b241c] dark:text-[#f4ede2] font-bold">{filteredArticles.length}</strong> of {availableArticles.length} stories
            </span>
            {activeFiltersCount > 0 && (
              <button
                onClick={clearAllFilters}
                className="font-platform-sans inline-flex items-center gap-1 text-[11px] font-bold text-[#a03818] dark:text-[#f1a184] hover:underline uppercase tracking-wider cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

        </div>
      </section>

      {/* 3. MAIN STORY ARCHIVE FEED */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-14 space-y-12">
        
        {filteredArticles.length > 0 ? (
          <>
            {/* A. FEATURED LEAD EDITORIAL STORY (Hero Composition) */}
            {featuredArticle && !searchQuery && !selectedCategory && (
              <section className="relative rounded-3xl border border-[#e1d8c6] dark:border-[#3b332b] bg-[#faf7f2] dark:bg-[#1c1814] overflow-hidden shadow-sm group">
                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  
                  {/* Left: Prominent Lead Image */}
                  <div 
                    onClick={() => onSelectArticle(featuredArticle.id)}
                    className="lg:col-span-7 relative min-h-[300px] lg:min-h-[440px] overflow-hidden cursor-pointer"
                  >
                    <img
                      src={featuredArticle.coverImage}
                      alt={featuredArticle.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent lg:hidden" />
                    <span className="absolute top-4 left-4 rounded-full px-3 py-1 bg-[#2b241c]/90 text-[#fcdcb6] text-[10px] font-mono uppercase tracking-widest font-bold backdrop-blur-md">
                      Featured Lead Story
                    </span>
                  </div>

                  {/* Right: Editorial Narrative Content */}
                  <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a03818] dark:text-[#f1a184] font-platform-sans">
                          {featuredArticle.category}
                        </span>
                        <span className="text-stone-300 dark:text-stone-700">•</span>
                        <span className="text-[10px] font-mono text-[#8b7b68] dark:text-[#b6a894]">
                          {featuredArticle.readingTime} min read
                        </span>
                      </div>

                      <h2 
                        onClick={() => onSelectArticle(featuredArticle.id)}
                        className="font-platform-serif text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight text-[#2b241c] dark:text-[#f4ede2] leading-tight hover:text-[#a03818] dark:hover:text-[#f1a184] transition-colors cursor-pointer"
                      >
                        {featuredArticle.title}
                      </h2>

                      <p className="font-platform-sans mt-4 text-sm sm:text-base leading-relaxed text-[#716659] dark:text-[#c7bbaa] line-clamp-4">
                        {featuredArticle.summary}
                      </p>
                    </div>

                    <div className="pt-6 mt-6 border-t border-[#e1d8c6] dark:border-[#3b332b] flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#edf2e8] dark:bg-[#293321] text-[#576449] dark:text-[#b6c8a4] border border-[#d8dfce] dark:border-[#414c38] flex items-center justify-center font-platform-serif font-bold text-base shrink-0">
                          {featuredArticle.authorName.charAt(0)}
                        </div>
                        <div className="flex flex-col text-left">
                          <span className="font-platform-sans text-xs font-bold text-[#2b241c] dark:text-[#f4ede2]">
                            {featuredArticle.authorName}
                          </span>
                          <span className="font-platform-sans text-[10px] text-[#8b7b68] dark:text-[#b6a894]">
                            {featuredArticle.authorSchool} • {featuredArticle.authorCountry}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => onSelectArticle(featuredArticle.id)}
                        className="font-platform-sans inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2b241c] hover:bg-[#a03818] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer dark:bg-[#f4ede2] dark:text-[#1a1a1a] dark:hover:bg-[#f1a184]"
                      >
                        <span>Read</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>

                </div>
              </section>
            )}

            {/* B. EDITORIAL STORY GRID (Asymmetrical & Thoughtful Cards) */}
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#e1d8c6] dark:border-[#3b332b] pb-3">
                <h3 className="font-platform-serif text-2xl font-medium tracking-tight text-[#2b241c] dark:text-[#f4ede2]">
                  {selectedCategory ? `${selectedCategory} Collection` : 'All Publications'}
                </h3>
                <span className="font-platform-sans text-xs font-bold uppercase tracking-wider text-[#8b7b68] dark:text-[#b6a894]">
                  {regularArticles.length + (searchQuery || selectedCategory ? 1 : 0)} Stories
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {(searchQuery || selectedCategory ? filteredArticles : regularArticles).map((article) => (
                  <div key={article.id}>
                    <ArticleCard
                      article={article}
                      onSelect={onSelectArticle}
                      articles={articles}
                      currentUser={currentUser}
                      onToggleBookmark={onToggleBookmark}
                      isBookmarked={currentUser?.bookmarks?.includes(article.id) || false}
                    />
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          /* EMPTY STATE */
          <div className="py-20 text-center bg-white dark:bg-[#1c1814] rounded-3xl border border-[#e1d8c6] dark:border-[#3b332b] p-8 max-w-xl mx-auto space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#fceee9] dark:bg-[#49291e] text-[#a03818] dark:text-[#f1a184] flex items-center justify-center mx-auto text-2xl">
              🔍
            </div>
            <h3 className="font-platform-serif text-2xl font-medium text-[#2b241c] dark:text-[#f4ede2]">
              No publications matched your search
            </h3>
            <p className="font-platform-sans text-xs sm:text-sm text-[#716659] dark:text-[#c7bbaa] max-w-md mx-auto leading-relaxed">
              We couldn't find any student stories matching your current filters. Try relaxing your search terms or exploring another academic category.
            </p>
            <div className="pt-2">
              <button
                onClick={clearAllFilters}
                className="font-platform-sans inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#a03818] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#852c11] transition-all cursor-pointer dark:bg-[#f1a184] dark:text-[#1a1a1a]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear All Filters</span>
              </button>
            </div>
          </div>
        )}

      </main>

    </div>
  );
}
