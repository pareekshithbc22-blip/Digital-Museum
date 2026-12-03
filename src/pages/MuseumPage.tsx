import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getMuseumBySlug, fetchMuseumArtifacts } from '../utils/dataLoader';
import { Artifact, MuseumCategory, MuseumEra } from '../types';
import { ArtifactCard } from '../components/ArtifactCard';
import { 
  ArrowLeft, 
  Sparkles, 
  Calendar, 
  MapPin, 
  Layers, 
  Crown, 
  Search, 
  ChevronLeft, 
  ChevronRight,
  Filter,
  RefreshCw,
  Clock
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useVoiceGuide } from '../context/VoiceContext';

const CATEGORIES: ('All' | MuseumCategory)[] = [
  'All',
  'Paintings',
  'Sculptures',
  'Royal Jewels',
  'Manuscripts',
  'Weapons & Armor',
  'Coins',
  'Ancient Relics',
  'Textiles'
];

const ERAS: ('All' | MuseumEra)[] = [
  'All',
  'Ancient & Antiquity',
  'Medieval',
  'Renaissance & Early Modern',
  '18th–19th Century',
  '20th Century & Modern'
];

const ERA_SUBTITLES: Record<string, string> = {
  'All': 'All Epochs',
  'Ancient & Antiquity': 'Prehistory–500 CE',
  'Medieval': '500–1400 CE',
  'Renaissance & Early Modern': '1400–1700 CE',
  '18th–19th Century': '1700–1900 CE',
  '20th Century & Modern': '1900+ CE'
};

const ITEMS_PER_PAGE = 24;

export const MuseumPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [museum, setMuseum] = useState(slug ? getMuseumBySlug(slug) : undefined);
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters inside Layer 2
  const [selectedCategory, setSelectedCategory] = useState<'All' | MuseumCategory>('All');
  const [selectedEra, setSelectedEra] = useState<'All' | MuseumEra>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Pagination & Load More state
  const [currentPage, setCurrentPage] = useState(1);
  const [displayLimit, setDisplayLimit] = useState(ITEMS_PER_PAGE);

  useEffect(() => {
    if (!slug) return;
    const currentMuseum = getMuseumBySlug(slug);
    setMuseum(currentMuseum);
    setSelectedCategory('All');
    setSelectedEra('All');
    setSearchQuery('');
    setCurrentPage(1);
    setDisplayLimit(ITEMS_PER_PAGE);

    // Scroll to top on navigation
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Load museum artifacts dynamically
    setIsLoading(true);
    fetchMuseumArtifacts(slug).then(items => {
      setArtifacts(items);
      setIsLoading(false);
    }).catch(err => {
      console.error(err);
      setIsLoading(false);
    });
  }, [slug]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
    setDisplayLimit(ITEMS_PER_PAGE);
  }, [selectedCategory, selectedEra, searchQuery]);

  // Separate flagships and filtered collection
  const flagshipItems = useMemo(() => {
    return artifacts.filter(a => a.isFlagship);
  }, [artifacts]);

  // Era counts for interactive timeline bar
  const eraCounts = useMemo(() => {
    const counts: Record<string, number> = { All: artifacts.length };
    artifacts.forEach(a => {
      counts[a.era] = (counts[a.era] || 0) + 1;
    });
    return counts;
  }, [artifacts]);

  const filteredArtifacts = useMemo(() => {
    return artifacts.filter(item => {
      const matchCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchEra = selectedEra === 'All' || item.era === selectedEra;
      
      const q = searchQuery.trim().toLowerCase();
      const matchQuery = !q || 
        item.title.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q) ||
        item.origin.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);

      return matchCategory && matchEra && matchQuery;
    });
  }, [artifacts, selectedCategory, selectedEra, searchQuery]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredArtifacts.length / displayLimit) || 1;
  const paginatedArtifacts = useMemo(() => {
    const startIndex = (currentPage - 1) * displayLimit;
    return filteredArtifacts.slice(startIndex, startIndex + displayLimit);
  }, [filteredArtifacts, currentPage, displayLimit]);

  const { registerMuseumState } = useVoiceGuide();

  useEffect(() => {
    if (museum && !isLoading) {
      registerMuseumState({
        museum,
        artifacts,
        filteredArtifacts,
        selectedCategory,
        setSelectedCategory,
        currentPage,
        totalPages,
        setCurrentPage,
        resetFilters: () => {
          setSelectedCategory('All');
          setSelectedEra('All');
          setSearchQuery('');
        }
      });
    }
    return () => registerMuseumState(null);
  }, [museum, isLoading, artifacts, filteredArtifacts, selectedCategory, currentPage, totalPages, registerMuseumState]);

  // Handle "Load More from Public Archives"
  const handleLoadMore = () => {
    setDisplayLimit(prev => Math.min(prev + 24, filteredArtifacts.length));
  };

  if (!museum) {
    return (
      <div className="min-h-screen bg-obsidian flex flex-col items-center justify-center p-6 text-center">
        <h2 className="font-serif text-3xl text-ivory font-bold mb-4">Museum Not Found</h2>
        <p className="text-ivory-dim mb-8">The requested institution does not exist in our catalog.</p>
        <Link
          to="/"
          className="px-6 py-3 rounded-full bg-gold text-obsidian-950 font-bold text-xs uppercase tracking-widest hover:bg-gold-light"
        >
          ← Return to Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-ivory pb-24">
      {/* 1. Top Navigation Bar: ← ALL MUSEUMS Link (scrolls naturally, non-sticky) */}
      <div className="border-b border-gold/15 bg-obsidian-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <Link
            to="/#directory"
            className="inline-flex items-center space-x-2 text-xs font-semibold text-gold hover:text-gold-light uppercase tracking-widest transition-colors py-1 px-2.5 rounded-lg hover:bg-gold/10"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>← ALL MUSEUMS</span>
          </Link>

          <div className="flex items-center space-x-3 text-xs text-ivory-dim">
            <span>{museum.country}</span>
            <span>•</span>
            <span className="text-gold">{museum.city}</span>
          </div>
        </div>
      </div>

      {/* 2. Museum-Specific Hero Banner: Brightened background image (opacity-60) with lighter gradient */}
      <motion.section 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative min-h-[52vh] sm:min-h-[58vh] flex items-center justify-center overflow-hidden border-b border-gold/25"
      >
        {/* Banner Backdrop with Real Architecture Clearly Visible */}
        <div className="absolute inset-0 z-0">
          <img
            src={museum.bannerImage || museum.coverImage}
            alt={museum.name}
            referrerPolicy={(museum.bannerImage || museum.coverImage).includes('wikimedia.org') ? 'no-referrer' : undefined}
            className="w-full h-full object-cover object-center filter brightness-105 contrast-110 opacity-60 scale-105 transition-all duration-1000"
          />
          {/* Lighter Gradient Overlay for Clear Architectural Visibility */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B0D10]/70 via-[#0B0D10]/40 to-[#0B0D10]" />
          <div className="absolute inset-0 bg-radial-gradient from-gold/15 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Animated Banner Content with Crisp Drop Shadows */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center flex flex-col items-center">
          {/* Exact Name, City and Founding Year Banner */}
          <div className="inline-flex items-center space-x-2 text-xs sm:text-sm font-semibold tracking-[0.25em] text-gold uppercase mb-4 px-4 py-1.5 rounded-full bg-obsidian-950/80 border border-gold/40 shadow-gold-glow backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-gold animate-spin-slow" />
            <span>
              WELCOME TO {museum.name.toUpperCase()} — {museum.city.toUpperCase()} · EST. {museum.estYear}
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-ivory mb-5 max-w-4xl drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
            {museum.name}
          </h1>

          <p className="font-sans text-sm sm:text-base md:text-lg text-ivory max-w-3xl leading-relaxed mb-8 drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)] font-medium">
            {museum.fullDesc}
          </p>

          {/* Quick Museum Stats */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 pt-4 border-t border-gold/20 text-xs sm:text-sm text-ivory-dim">
            <div className="flex items-center space-x-2 bg-obsidian-950/70 px-3 py-1 rounded-full border border-gold/20 backdrop-blur-md">
              <MapPin className="w-4 h-4 text-gold" />
              <span>{museum.city}, {museum.country}</span>
            </div>
            <div className="flex items-center space-x-2 bg-obsidian-950/70 px-3 py-1 rounded-full border border-gold/20 backdrop-blur-md">
              <Calendar className="w-4 h-4 text-gold" />
              <span>Founded {museum.estYear}</span>
            </div>
            <div className="flex items-center space-x-2 bg-obsidian-950/70 px-3 py-1 rounded-full border border-gold/20 backdrop-blur-md">
              <Layers className="w-4 h-4 text-gold" />
              <span className="text-gold font-semibold">{artifacts.length} Dated Artifacts Archived</span>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 3. Flagship Highlights Showcase (If Available) */}
      {flagshipItems.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-1.5 rounded-md bg-gold/20 border border-gold/40">
              <Crown className="w-5 h-5 text-gold" />
            </div>
            <div>
              <h2 className="font-serif text-2xl font-bold text-ivory">
                Flagship Treasures & Masterpieces
              </h2>
              <p className="text-xs text-gold/80 tracking-wider uppercase">
                Hand-curated pinnacle artifacts with rich historical provenance
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {flagshipItems.slice(0, 8).map(artifact => (
              <ArtifactCard key={artifact.id} artifact={artifact} />
            ))}
          </div>
        </section>
      )}

      {/* 4. Complete Collection Gallery with Interactive Era Timeline & Category Filters */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        {/* Section Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-gold/20 gap-4">
          <div>
            <span className="text-xs font-semibold text-gold tracking-widest uppercase block mb-1">
              Official Museum Archive ({artifacts.length} Verified Items)
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ivory">
              Explore the Permanent Collection
            </h2>
          </div>
          <div className="text-xs text-ivory-dim">
            Displaying <strong className="text-gold font-bold">{filteredArtifacts.length}</strong> items meeting criteria
          </div>
        </div>

        {/* Filters Panel: Interactive Era Timeline & Category Filters */}
        <div className="bg-[#12151C]/90 border border-gold/25 rounded-2xl p-5 sm:p-7 mb-10 shadow-obsidian-card backdrop-blur-xl space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-gold/15">
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-gold">
              <Filter className="w-4 h-4" />
              <span>Museum Gallery Filters & Chronological Timeline</span>
            </div>
            {(selectedCategory !== 'All' || selectedEra !== 'All' || searchQuery) && (
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedEra('All');
                  setSearchQuery('');
                }}
                className="text-xs text-gold hover:text-gold-light underline underline-offset-4 cursor-pointer"
              >
                Reset All Filters
              </button>
            )}
          </div>

          {/* Search within museum */}
          <div className="relative">
            <Search className="w-4 h-4 text-gold/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search within ${museum.name}... (e.g. title, bronze, 1500, gold)`}
              className="w-full pl-10 pr-4 py-2.5 bg-obsidian-950/80 border border-gold/30 rounded-xl text-ivory placeholder-ivory-dim/50 text-sm focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold"
            />
          </div>

          {/* Interactive Era Timeline Bar */}
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <Clock className="w-4 h-4 text-gold" />
              <label className="text-xs font-semibold text-ivory uppercase tracking-wider">
                Chronological Era Timeline
              </label>
            </div>

            <div className="relative pt-1 pb-2">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 relative z-10">
                {ERAS.map((era) => {
                  const isActive = selectedEra === era;
                  const count = eraCounts[era] || 0;
                  const subtitle = ERA_SUBTITLES[era] || '';

                  return (
                    <button
                      key={era}
                      onClick={() => setSelectedEra(era)}
                      className={`relative flex flex-col items-center p-3 rounded-xl border text-center transition-all cursor-pointer ${
                        isActive
                          ? 'bg-gold/25 border-gold shadow-gold-glow text-ivory font-bold'
                          : 'bg-obsidian-950/80 border-gold/20 text-ivory-dim hover:text-gold hover:border-gold/50'
                      }`}
                    >
                      {/* Active Glowing Dot */}
                      <span className={`w-2 h-2 rounded-full mb-1.5 transition-all ${
                        isActive ? 'bg-gold ring-4 ring-gold/30' : 'bg-gold/30'
                      }`} />
                      
                      <span className="text-xs font-serif leading-tight line-clamp-1 mb-0.5">
                        {era}
                      </span>
                      
                      <span className="text-[10px] text-ivory-dark font-sans leading-none">
                        {subtitle}
                      </span>

                      <span className="text-[11px] font-mono text-gold-warm mt-1 font-semibold">
                        {count} {count === 1 ? 'item' : 'items'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="pt-2 border-t border-gold/10">
            <label className="block text-xs font-semibold text-ivory uppercase tracking-wider mb-2.5">
              Artifact Category
            </label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(cat => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`text-xs px-3.5 py-1.5 rounded-full font-medium transition-all cursor-pointer ${
                      isActive
                        ? 'bg-gold text-obsidian-950 shadow-gold-glow font-bold'
                        : 'bg-obsidian-950/80 text-ivory-muted hover:text-gold border border-gold/20 hover:border-gold/50'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 5. Artifacts Grid */}
        {isLoading ? (
          <div className="py-12">
            <div className="text-center mb-8">
              <RefreshCw className="w-8 h-8 text-gold animate-spin mx-auto mb-3" />
              <p className="text-ivory-dim text-sm">Retrieving dated archival artifacts from verified public records...</p>
            </div>
            {/* Shimmer Skeletons Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="rounded-xl bg-[#12151C]/80 border border-gold/20 p-4 animate-pulse space-y-3">
                  <div className="aspect-[4/3] bg-obsidian-900 rounded-lg" />
                  <div className="h-4 bg-obsidian-900 rounded w-3/4" />
                  <div className="h-3 bg-obsidian-900 rounded w-1/2" />
                </div>
              ))}
            </div>
          </div>
        ) : paginatedArtifacts.length > 0 ? (
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {paginatedArtifacts.map(artifact => (
                <ArtifactCard key={artifact.id} artifact={artifact} />
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-gold/15">
              {/* Page Number Status */}
              <div className="text-xs text-ivory-dim">
                Page <span className="text-gold font-bold">{currentPage}</span> of{' '}
                <span className="text-gold font-bold">{totalPages}</span> (Showing{' '}
                {paginatedArtifacts.length} of {filteredArtifacts.length} items)
              </div>

              {/* Page Buttons */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-2 rounded-lg bg-obsidian-900/80 border border-gold/20 text-ivory disabled:opacity-40 disabled:cursor-not-allowed hover:border-gold text-xs transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {Array.from({ length: Math.min(totalPages, 5) }, (_, idx) => {
                  const pNum = idx + 1;
                  const isActive = pNum === currentPage;
                  return (
                    <button
                      key={pNum}
                      onClick={() => setCurrentPage(pNum)}
                      className={`w-8 h-8 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-gold text-obsidian-950 font-bold shadow-gold-glow'
                          : 'bg-obsidian-900/80 text-ivory-muted hover:text-gold border border-gold/20'
                      }`}
                    >
                      {pNum}
                    </button>
                  );
                })}

                {totalPages > 5 && (
                  <span className="text-xs text-ivory-dim px-1">... {totalPages}</span>
                )}

                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-2 rounded-lg bg-obsidian-900/80 border border-gold/20 text-ivory disabled:opacity-40 disabled:cursor-not-allowed hover:border-gold text-xs transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Load More from Public Archives Button */}
              {displayLimit < filteredArtifacts.length && (
                <button
                  onClick={handleLoadMore}
                  className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-full bg-gold/15 hover:bg-gold text-gold-light hover:text-obsidian-950 font-semibold text-xs tracking-wider uppercase border border-gold/40 hover:border-gold transition-all shadow-sm cursor-pointer"
                >
                  <Layers className="w-4 h-4" />
                  <span>Load More from Public Archives</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-20 bg-[#12151C]/60 border border-gold/20 rounded-2xl p-8 backdrop-blur-md">
            <Search className="w-10 h-10 text-gold/40 mx-auto mb-3" />
            <h3 className="font-serif text-xl font-bold text-ivory mb-2">
              No Artifacts Found
            </h3>
            <p className="text-ivory-dim text-sm max-w-md mx-auto mb-6">
              No artifacts match your selected category and era filter in this museum.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSelectedEra('All');
                setSearchQuery('');
              }}
              className="px-6 py-2.5 rounded-full bg-gold/20 text-gold font-semibold text-xs uppercase tracking-wider border border-gold/40 hover:bg-gold hover:text-obsidian-950 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
