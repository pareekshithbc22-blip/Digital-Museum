import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, Sparkles, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Artifact } from '../types';
import { fetchMuseumArtifacts, getArtifactThumbnail, getMuseumBySlug, sanitizeFrontendText } from '../utils/dataLoader';

const SPOTLIGHT_SLUGS = [
  'louvre-museum',
  'the-metropolitan-museum-of-art',
  'victoria-and-albert-museum',
  'rijksmuseum',
  'national-archaeological-museum-athens',
  'tokyo-national-museum'
];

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
                  className="group relative flex flex-col rounded-xl bg-obsidian-900/90 border border-gold/20 hover:border-gold/70 transition-all duration-300 overflow-hidden shadow-obsidian-card hover:shadow-gold-glow h-full"
                >
                  <div className="relative aspect-square w-full bg-obsidian-950 overflow-hidden p-2 flex items-center justify-center">
                    <img
                      src={getArtifactThumbnail(item)}
                      alt={sanitizeFrontendText(item.title)}
                      loading="lazy"
                      className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-108 filter contrast-105"
                    />
                    <div className="absolute top-2 left-2 flex items-center space-x-1 px-2 py-0.5 rounded-full bg-gold/90 text-obsidian-950 text-[9px] font-bold tracking-wider uppercase shadow">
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
