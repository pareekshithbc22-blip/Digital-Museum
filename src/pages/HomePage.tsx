import React, { useState, useMemo, useEffect } from 'react';
import { getAllMuseums } from '../utils/dataLoader';
import { COUNTRIES } from '../data/museums';
import { MuseumCard } from '../components/MuseumCard';
import { FeaturedTreasuresStrip } from '../components/FeaturedTreasuresStrip';
import { Search, Globe, Landmark, Layers, Sparkles, ChevronDown } from 'lucide-react';
import { motion, useScroll, useTransform } from 'framer-motion';
import artifactsSummary from '../data/artifactsSummary.json';
import heroMosaic from '../data/heroMosaic.json';

const BACKUP_MOSAIC_IMAGES = [
  'https://images.metmuseum.org/CRDImages/ep/web-large/DP-42549-001.jpg',
  'https://openaccess-cdn.clevelandart.org/1915.534/1915.534_web.jpg',
  'https://api.nga.gov/iiif/4823046d-8c2c-4ae0-bc6f-c9fcae27ff2b/full/!450,450/0/default.jpg',
  'https://openaccess-cdn.clevelandart.org/1921.1239/1921.1239_web.jpg',
];

const HeroMosaicTile: React.FC<{ tile: { id?: string; title: string; imageUrl: string } }> = ({ tile }) => {
  const candidates = Array.from(new Set([tile.imageUrl, ...BACKUP_MOSAIC_IMAGES].filter(Boolean)));
  const [srcIdx, setSrcIdx] = useState(0);

  return (
    <div className="relative w-full h-full overflow-hidden rounded-lg border border-gold/30 bg-obsidian-950">
      <img
        src={candidates[Math.min(srcIdx, candidates.length - 1)]}
        alt={tile.title}
        referrerPolicy="no-referrer"
        onError={() => {
          if (srcIdx < candidates.length - 1) {
            setSrcIdx((prev) => prev + 1);
          }
        }}
        className="w-full h-full object-cover object-center filter brightness-[0.65] contrast-115 saturate-110 transition-transform duration-1000"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />
    </div>
  );
};

const GoldSectionDivider: React.FC = () => (
  <div className="w-full max-w-6xl mx-auto px-6 py-2 flex items-center justify-center gap-4 opacity-80">
    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gold/45 to-gold/25" />
    <span className="text-gold text-[10px] tracking-[0.35em] uppercase select-none">◆</span>
    <div className="h-px flex-1 bg-gradient-to-l from-transparent via-gold/45 to-gold/25" />
  </div>
);

const AnimatedCounter: React.FC<{ target: number; suffix?: string; duration?: number }> = ({ 
  target, 
  suffix = '', 
  duration = 1800 
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    let frameId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(easedProgress * target));

      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        setCount(target);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [target, duration]);

  return (
    <span>
      {count.toLocaleString()}{suffix}
    </span>
  );
};

export const HomePage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<string>('All Countries');

  const { scrollYProgress } = useScroll();
  const heroBgY = useTransform(scrollYProgress, [0, 0.4], ['0%', '18%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0.35]);

  const allMuseums = useMemo(() => getAllMuseums(), []);

  const filteredMuseums = useMemo(() => {
    return allMuseums.filter((museum) => {
      const matchesCountry =
        selectedCountry === 'All Countries' || museum.country === selectedCountry;

      const query = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !query ||
        museum.name.toLowerCase().includes(query) ||
        museum.city.toLowerCase().includes(query) ||
        museum.country.toLowerCase().includes(query) ||
        museum.shortDesc.toLowerCase().includes(query);

      return matchesCountry && matchesQuery;
    });
  }, [allMuseums, selectedCountry, searchQuery]);

  const totalMuseumsCount = allMuseums.length || 32;
  const totalCountriesCount = COUNTRIES.length - 1;
  const totalArtifactsCount = artifactsSummary.totalArtifacts || 0;

  return (
    <div className="relative min-h-screen text-ivory">
      {/* Golden Scroll-Progress Bar fixed at top of page */}
      <motion.div 
        style={{ scaleX: scrollYProgress }} 
        className="fixed top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-gold via-gold-light to-gold origin-left z-50 pointer-events-none shadow-[0_0_10px_rgba(212,175,55,0.7)]" 
      />

      {/* Fixed Atmospheric Background Layer (softened so App's brighter architecture shows through) */}
      <div 
        className="fixed inset-0 z-[-1] pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gold/10 via-[#0B0D10]/35 to-[#0B0D10]/70" 
      />

      {/* 1. Hero Section: Curated 12-Artifact Mosaic Collage Background */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <motion.div 
          style={{ y: heroBgY, opacity: heroOpacity }}
          className="absolute inset-0 z-0"
        >
          {/* Seamless Framed Multi-Artifact Mosaic Grid (12 Verified Masterworks) */}
          <div className="w-full h-full grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 grid-rows-4 sm:grid-rows-3 md:grid-rows-2 gap-1.5 p-2 bg-[#0B0D10] scale-105">
            {heroMosaic.map((tile, idx) => (
              <HeroMosaicTile key={tile.id || idx} tile={tile} />
            ))}
          </div>
          {/* Balanced Vignette so Mosaic Remains Clearly Visible While Title Pops */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B0D10]/55 via-[#0B0D10]/50 to-[#0B0D10]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[550px] bg-gradient-radial from-[#0B0D10]/75 via-gold/10 to-transparent blur-2xl pointer-events-none" />
        </motion.div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center flex flex-col items-center">
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center space-x-2 text-xs sm:text-sm font-semibold tracking-[0.25em] text-gold uppercase mb-6 px-4 py-1.5 rounded-full bg-gold/15 border border-gold/40 backdrop-blur-md shadow-gold-glow"
          >
            <Sparkles className="w-3.5 h-3.5 text-gold" />
            <span>— HISTORY, ART & THE EXTRAORDINARY</span>
            <Sparkles className="w-3.5 h-3.5 text-gold" />
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="font-serif text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-ivory max-w-4xl leading-[1.1] mb-6 drop-shadow-xl"
          >
            The Digital <span className="italic font-normal gold-gradient-text">Museum</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="font-sans text-base sm:text-xl md:text-2xl text-ivory max-w-2xl font-light leading-relaxed mb-12 drop-shadow-md"
          >
            Human history. Without borders. Discover the treasures that tell our story.
          </motion.p>

          {/* Live Stats Counters (Dynamic Exact Verified Counts) */}
          <motion.div 
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="grid grid-cols-3 gap-3 sm:gap-8 w-full max-w-3xl pt-4 border-t border-gold/25"
          >
            <div className="flex flex-col items-center p-3 sm:p-5 rounded-2xl bg-obsidian-900/75 backdrop-blur-xl border border-gold/30 shadow-obsidian-card">
              <div className="flex items-center space-x-2 text-gold mb-1">
                <Landmark className="w-4 h-4 sm:w-5 sm:h-5 text-gold" />
                <span className="font-serif text-2xl sm:text-4xl font-bold text-ivory">
                  <AnimatedCounter target={totalMuseumsCount} />
                </span>
              </div>
              <span className="text-[11px] sm:text-xs text-ivory-dim uppercase tracking-wider text-center font-medium">
                Iconic Museums
              </span>
            </div>

            <div className="flex flex-col items-center p-3 sm:p-5 rounded-2xl bg-obsidian-900/75 backdrop-blur-xl border border-gold/30 shadow-obsidian-card">
              <div className="flex items-center space-x-2 text-gold mb-1">
                <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-gold" />
                <span className="font-serif text-2xl sm:text-4xl font-bold text-ivory">
                  <AnimatedCounter target={totalCountriesCount} />
                </span>
              </div>
              <span className="text-[11px] sm:text-xs text-ivory-dim uppercase tracking-wider text-center font-medium">
                Countries Represented
              </span>
            </div>

            <div className="flex flex-col items-center p-3 sm:p-5 rounded-2xl bg-obsidian-900/75 backdrop-blur-xl border border-gold/30 shadow-obsidian-card">
              <div className="flex items-center space-x-2 text-gold mb-1">
                <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-gold" />
                <span className="font-serif text-2xl sm:text-4xl font-bold text-gold-warm font-mono">
                  <AnimatedCounter target={totalArtifactsCount} />
                </span>
              </div>
              <span className="text-[11px] sm:text-xs text-ivory-dim uppercase tracking-wider text-center font-medium">
                Verified Historical Artifacts
              </span>
            </div>
          </motion.div>

          <motion.a
            href="#directory"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="mt-12 group inline-flex flex-col items-center space-y-1.5 text-xs uppercase tracking-widest text-gold/90 hover:text-gold transition-colors cursor-pointer"
          >
            <span>Explore The Museum Directory</span>
            <ChevronDown className="w-4 h-4 animate-bounce text-gold" />
          </motion.a>
        </div>
      </section>

      {/* 2. Featured World Treasures Strip */}
      <GoldSectionDivider />
      <FeaturedTreasuresStrip />
      <GoldSectionDivider />

      {/* 3. Directory Section (lighter backdrop so architectural museum photo gleams behind cards) */}
      <section id="directory" className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="absolute inset-0 bg-obsidian-950/20 backdrop-blur-[1px] rounded-3xl -z-10 pointer-events-none" />

        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-semibold text-gold tracking-[0.2em] uppercase block mb-2">
            Layer 1 — The World Grand Tour
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ivory mb-4">
            32 World-Famous Historical Museums
          </h2>
          <p className="text-ivory-dim text-sm sm:text-base leading-relaxed">
            Select an institution to step inside its dedicated gallery floor, explore cataloged pre-1920 works sourced directly from official museum archives, and examine historical provenance in high resolution.
          </p>
        </div>

        {/* Directory Filters */}
        <div className="bg-[#12151C]/90 border border-gold/30 rounded-2xl p-5 sm:p-7 mb-12 shadow-obsidian-card backdrop-blur-xl">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-5">
            <div className="relative w-full md:flex-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gold/60">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search a museum, city or country..."
                className="w-full pl-11 pr-4 py-3 bg-obsidian-950 border border-gold/30 rounded-xl text-ivory placeholder-ivory-dim/60 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold text-sm transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-xs text-ivory-dim hover:text-gold cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="relative w-full md:w-72">
              <label htmlFor="country-select" className="sr-only">Country / Region</label>
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gold/60">
                <Globe className="w-4 h-4" />
              </div>
              <select
                id="country-select"
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="w-full pl-10 pr-8 py-3 bg-obsidian-950 border border-gold/30 rounded-xl text-ivory text-sm focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold appearance-none cursor-pointer"
              >
                {COUNTRIES.map((country) => (
                  <option key={country} value={country} className="bg-obsidian-950 text-ivory">
                    {country}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-gold/60 text-xs">
                ▼
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-gold/15">
            <span className="text-[11px] font-semibold text-ivory-dim uppercase tracking-wider block mb-2.5">
              Quick Filter By Region:
            </span>
            <div className="flex flex-wrap gap-2">
              {COUNTRIES.map((pill) => {
                const isSelected = selectedCountry === pill;
                return (
                  <button
                    key={pill}
                    onClick={() => setSelectedCountry(pill)}
                    className={`relative text-xs px-3.5 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'text-obsidian-950 font-bold'
                        : 'text-ivory-muted hover:text-gold bg-obsidian-950/80 border border-gold/20 hover:border-gold/50'
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="activeCountryPill"
                        className="absolute inset-0 bg-gradient-to-r from-gold-deep via-gold to-gold-warm rounded-full shadow-gold-glow"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10">{pill}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-gold/10 flex flex-wrap items-center justify-between text-xs text-ivory-dim">
            <span>
              Showing <strong className="text-gold font-bold">{filteredMuseums.length}</strong> of {allMuseums.length} museums
            </span>
            {(searchQuery || selectedCountry !== 'All Countries') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCountry('All Countries');
                }}
                className="text-gold hover:text-gold-light underline underline-offset-4 cursor-pointer"
              >
                Reset all filters
              </button>
            )}
          </div>
        </div>

        {/* Museum Grid */}
        {filteredMuseums.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredMuseums.map((museum, idx) => (
              <MuseumCard key={museum.slug} museum={museum} index={idx} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-obsidian-900/50 border border-gold/20 rounded-2xl p-8">
            <Landmark className="w-12 h-12 text-gold/40 mx-auto mb-4" />
            <h3 className="font-serif text-xl text-ivory font-bold mb-2">No Museums Matched Your Search</h3>
            <p className="text-ivory-dim text-sm max-w-md mx-auto mb-6">
              We couldn’t find any museums matching "{searchQuery}". Try searching for another country or city.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCountry('All Countries');
              }}
              className="px-6 py-2.5 rounded-full bg-gold/20 hover:bg-gold/30 border border-gold/40 text-gold-light text-xs font-semibold tracking-wider uppercase cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
