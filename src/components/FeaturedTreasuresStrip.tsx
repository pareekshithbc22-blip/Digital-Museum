import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, Sparkles, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Artifact } from '../types';
import { fetchMuseumArtifacts, getArtifactThumbnail, getMuseumBySlug, sanitizeFrontendText } from '../utils/dataLoader';

export const SPOTLIGHT_SLUGS = [
  'the-metropolitan-museum-of-art',
  'national-gallery-of-art',
  'cleveland-museum-of-art',
  'rijksmuseum',
  'national-gallery-london',
  'minneapolis-institute-of-art'
];

const BACKUP_SPOTLIGHT_IMAGES = [
  'https://images.metmuseum.org/CRDImages/ep/web-large/DP-42549-001.jpg',
  'https://openaccess-cdn.clevelandart.org/1915.534/1915.534_web.jpg',
  'https://api.nga.gov/iiif/4823046d-8c2c-4ae0-bc6f-c9fcae27ff2b/full/!450,450/0/default.jpg',
];

const SpotlightTreasureImage: React.FC<{ item: Artifact; index: number }> = ({ item, index }) => {
  const thumb = getArtifactThumbnail(item);
  const candidates = Array.from(
    new Set([thumb, item.imageUrl, ...BACKUP_SPOTLIGHT_IMAGES].filter(Boolean))
  );
  const [srcIndex, setSrcIndex] = useState(0);
  const currentSrc = candidates[Math.min(srcIndex, candidates.length - 1)] || BACKUP_SPOTLIGHT_IMAGES[index % BACKUP_SPOTLIGHT_IMAGES.length];

  return (
    <img
      src={currentSrc}
      alt={sanitizeFrontendText(item.title)}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => {
        if (srcIndex < candidates.length - 1) {
          setSrcIndex((prev) => prev + 1);
        }
      }}
      className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-108 filter contrast-105"
    />
  );
};

export const FeaturedTreasuresStrip: React.FC = () => {
  const [treasures, setTreasures] = useState<Artifact[]>([]);

  useEffect(() => {
    let mounted = true;
    Promise.all(
      SPOTLIGHT_SLUGS.map(async (slug) => {
        const items = await fetchMuseumArtifacts(slug);
        return items.find((a) => a.isFlagship) || items[0] || null;
      })
    ).then((results) => {
      if (mounted) {
        setTreasures(results.filter((x): x is Artifact => Boolean(x)));
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  if (treasures.length === 0) {
    return null;
  }

  return (
    <section className="relative w-full py-12 sm:py-16 border-y border-gold/15 bg-obsidian-950/60 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-semibold text-gold tracking-widest uppercase mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-gold" />
              <span>Curatorial Spotlight</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ivory">
              Pinnacle World Treasures
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-ivory-dim max-w-md">
            Direct access to verified surviving masterworks held in official international museum collections.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
          {treasures.map((item, idx) => {
            const museum = getMuseumBySlug(item.museumSlug);
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
              >
                <Link
                  to={`/artifact/${item.id}`}
                  className="group relative flex flex-col rounded-xl bg-obsidian-900/90 border border-gold/25 hover:border-gold/80 transition-all duration-300 overflow-hidden shadow-obsidian-card hover:shadow-gold-glow hover:-translate-y-1 h-full"
                >
                  {/* Soft spotlight glow + animated gold hairline corners */}
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_center,rgba(212,175,55,0.16),transparent_65%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" />
                  <div className="pointer-events-none absolute inset-x-6 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-gold to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20" />
                  <div className="relative aspect-square w-full bg-obsidian-950 overflow-hidden p-2 flex items-center justify-center">
                    <SpotlightTreasureImage item={item} index={idx} />
                    <div className="absolute top-2 left-2 flex items-center space-x-1 px-2 py-0.5 rounded-full bg-gold/90 text-obsidian-950 text-[9px] font-bold tracking-wider uppercase shadow z-20">
                      <Crown className="w-2.5 h-2.5" />
                      <span>Icon</span>
                    </div>
                  </div>

                  <div className="p-3 flex-1 flex flex-col justify-between border-t border-gold/10">
                    <div>
                      <span className="text-[10px] text-gold uppercase tracking-wider block font-semibold mb-1 line-clamp-1">
                        {museum?.name || item.museumName}
                      </span>
                      <h4 className="font-serif text-xs sm:text-sm font-bold text-ivory group-hover:text-gold-light transition-colors line-clamp-2 mb-2">
                        {sanitizeFrontendText(item.title)}
                      </h4>
                    </div>

                    <div className="pt-2 border-t border-gold/10 flex items-center justify-between text-[11px] text-ivory-dim">
                      <span className="text-gold-warm font-medium truncate">{sanitizeFrontendText(item.date)}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-gold shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
