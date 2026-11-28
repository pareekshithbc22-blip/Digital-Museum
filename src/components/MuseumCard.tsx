import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Museum } from '../types';
import { MapPin, ArrowUpRight, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface MuseumCardProps {
  museum: Museum & { artifactCount?: number };
  index?: number;
}

export const MuseumCard: React.FC<MuseumCardProps> = ({ museum, index = 0 }) => {
  const [imgSrc, setImgSrc] = useState(museum.coverImage);
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 32, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, delay: (index % 3) * 0.1, ease: [0.21, 0.47, 0.32, 0.98] }}
      className="group relative rounded-2xl bg-[#12151C]/85 backdrop-blur-md border border-gold/20 hover:border-gold/70 transition-all duration-300 overflow-hidden shadow-obsidian-card hover:shadow-gold-glow hover:-translate-y-1.5 flex flex-col h-full"
    >
      {/* Delicate Architectural Gold Corner-Frame Borders */}
      <div className="absolute top-0 left-0 w-3.5 h-3.5 border-t-2 border-l-2 border-gold/40 group-hover:border-gold transition-colors z-20 pointer-events-none" />
      <div className="absolute top-0 right-0 w-3.5 h-3.5 border-t-2 border-r-2 border-gold/40 group-hover:border-gold transition-colors z-20 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-3.5 h-3.5 border-b-2 border-l-2 border-gold/40 group-hover:border-gold transition-colors z-20 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-3.5 h-3.5 border-b-2 border-r-2 border-gold/40 group-hover:border-gold transition-colors z-20 pointer-events-none" />

      {/* Top Image Banner */}
      <div className="relative h-60 sm:h-64 w-full overflow-hidden bg-obsidian-950">
        {/* Shimmer skeleton while loading */}
        {!isLoaded && (
          <div className="absolute inset-0 bg-obsidian-900 animate-pulse flex items-center justify-center">
            <div className="w-8 h-8 rounded-full border border-gold/30 border-t-gold animate-spin" />
          </div>
        )}

        <img
          src={imgSrc}
          alt={museum.name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setIsLoaded(true)}
          onError={() => {
            setImgSrc('https://upload.wikimedia.org/wikipedia/commons/3/3a/British_Museum_from_NE_2.JPG');
            setIsLoaded(true);
          }}
          className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 filter brightness-95 group-hover:brightness-105 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Gradient Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#12151C] via-[#12151C]/40 to-transparent" />

        {/* Badges Overlay */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-obsidian-950/85 backdrop-blur-md text-gold border border-gold/30 shadow">
            {museum.country}
          </span>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-gold/15 backdrop-blur-md text-gold-light border border-gold/40 flex items-center space-x-1 shadow">
            <Sparkles className="w-3 h-3 text-gold" />
            <span>EST. {museum.estYear}</span>
          </span>
        </div>

        {/* City Eyebrow */}
        <div className="absolute bottom-3 left-4 flex items-center space-x-1.5 text-xs text-gold font-medium tracking-wide">
          <MapPin className="w-3.5 h-3.5" />
          <span>{museum.city}</span>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          {/* Museum Name */}
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-ivory group-hover:text-gold-light transition-colors leading-snug break-words mb-3">
            {museum.name}
          </h3>

          <p className="text-ivory-dim text-sm leading-relaxed line-clamp-3 mb-5">
            {museum.shortDesc}
          </p>

          {/* Highlights Mini Pills */}
          {museum.featuredTreasuresSummary && (
            <div className="flex flex-wrap gap-1.5 mb-6">
              {museum.featuredTreasuresSummary.slice(0, 2).map((item, idx) => (
                <span
                  key={idx}
                  className="text-[11px] px-2.5 py-1 rounded-md bg-obsidian-950/80 text-ivory-muted border border-gold/15 line-clamp-1"
                >
                  ✦ {item}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Bar: Exact Varied Count + Enter Button */}
        <div className="pt-4 border-t border-gold/10 flex items-center justify-between mt-auto">
          <div className="flex flex-col">
            <span className="text-[10px] text-ivory-dark uppercase tracking-widest font-medium">Curated Archive</span>
            <span className="text-sm font-semibold text-gold font-mono">
              {museum.artifactCount ? `${museum.artifactCount.toLocaleString()} Artifacts` : '500+ Artifacts'}
            </span>
          </div>

          <Link
            to={`/museum/${museum.slug}`}
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-gold/10 hover:bg-gold text-gold hover:text-obsidian-950 border border-gold/30 hover:border-gold font-semibold text-xs tracking-wider uppercase transition-all duration-300"
          >
            <span>Enter Museum</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};
