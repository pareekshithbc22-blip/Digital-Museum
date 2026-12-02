import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Artifact } from '../types';
import { getArtifactThumbnail, sanitizeFrontendText } from '../utils/dataLoader';
import { Calendar, MapPin, ArrowUpRight, Crown, Landmark } from 'lucide-react';

interface ArtifactCardProps {
  artifact: Artifact;
}

export const ArtifactCard: React.FC<ArtifactCardProps> = ({ artifact }) => {
  const [useOriginal, setUseOriginal] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const cleanTitle = sanitizeFrontendText(artifact.title);
  const cleanDate = sanitizeFrontendText(artifact.date);
  const cleanOrigin = sanitizeFrontendText(artifact.origin);

  const thumbUrl = getArtifactThumbnail(artifact);
  const activeSrc = useOriginal ? artifact.imageUrl : thumbUrl;

  return (
    <Link
      to={`/artifact/${artifact.id}`}
      className="group relative flex flex-col rounded-xl bg-[#12151C]/85 backdrop-blur-md border border-gold/20 hover:border-gold/70 transition-all duration-300 overflow-hidden shadow-obsidian-card hover:shadow-gold-glow hover:-translate-y-1.5"
    >
      {/* Soft Spotlight Radial Glow + Animated Top Gold Hairline */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_center,rgba(212,175,55,0.14),transparent_60%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" />
      <div className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-gold to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20" />

      {/* Delicate Architectural Gold Corner-Frame Borders */}
      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-gold/40 group-hover:border-gold transition-colors z-20 pointer-events-none" />
      <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-gold/40 group-hover:border-gold transition-colors z-20 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-gold/40 group-hover:border-gold transition-colors z-20 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-gold/40 group-hover:border-gold transition-colors z-20 pointer-events-none" />

      {/* Image Area with Shimmer Skeleton */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-obsidian-950">
        {!isLoaded && !imgFailed && (
          <div className="absolute inset-0 bg-obsidian-900 animate-pulse flex items-center justify-center">
            <div className="w-6 h-6 rounded-full border border-gold/30 border-t-gold animate-spin" />
          </div>
        )}

        {imgFailed ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-obsidian-900 to-obsidian-950 text-gold/50 p-4 text-center">
            <Landmark className="w-8 h-8 mb-2" />
            <span className="text-[11px] uppercase tracking-wider line-clamp-2">{cleanTitle}</span>
          </div>
        ) : (
          <img
            src={activeSrc}
            alt={cleanTitle}
            loading="lazy"
            decoding="async"
            onLoad={() => setIsLoaded(true)}
            onError={() => {
              if (!useOriginal && thumbUrl !== artifact.imageUrl) {
                setUseOriginal(true);
              } else {
                setImgFailed(true);
                setIsLoaded(true);
              }
            }}
            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 filter brightness-95 group-hover:brightness-105 ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Gradient Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#12151C] via-transparent to-black/30 pointer-events-none" />

        {/* Flagship Ribbon if applicable */}
        {artifact.isFlagship && (
          <div className="absolute top-3 left-3 flex items-center space-x-1 px-2.5 py-1 rounded-full bg-gold/90 text-obsidian-950 text-[10px] font-bold tracking-widest uppercase shadow-md z-10">
            <Crown className="w-3 h-3" />
            <span>Masterpiece</span>
          </div>
        )}

        {/* Category Chip */}
        <div className="absolute top-3 right-3 px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-semibold bg-obsidian-950/85 backdrop-blur-md text-gold border border-gold/30 z-10">
          {artifact.category}
        </div>
      </div>

      {/* Details Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-[11px] font-medium text-gold/80 uppercase tracking-widest block mb-1">
            {artifact.era}
          </span>

          <h4 className="font-serif text-base sm:text-lg font-bold text-ivory group-hover:text-gold-light transition-colors line-clamp-2 mb-3">
            {cleanTitle}
          </h4>
        </div>

        <div className="space-y-2 pt-3 border-t border-gold/10">
          <div className="flex items-center space-x-1.5 text-xs text-gold-warm font-semibold">
            <Calendar className="w-3.5 h-3.5 text-gold shrink-0" />
            <span className="truncate">{cleanDate}</span>
          </div>

          <div className="flex items-center space-x-1.5 text-xs text-ivory-dim">
            <MapPin className="w-3.5 h-3.5 text-ivory-dark shrink-0" />
            <span className="truncate">{cleanOrigin}</span>
          </div>

          <div className="pt-2 flex items-center justify-between text-xs text-gold group-hover:text-gold-light font-medium">
            <span>Explore Treasure</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      </div>
    </Link>
  );
};
