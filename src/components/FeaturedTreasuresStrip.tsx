import React from 'react';
import { Link } from 'react-router-dom';
import { Crown, Sparkles, ArrowUpRight, Calendar, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

interface FeaturedTreasure {
  id: string;
  title: string;
  museumName: string;
  city: string;
  date: string;
  category: string;
  imageUrl: string;
}

const FEATURED_TREASURES: FeaturedTreasure[] = [
  {
    id: 'tower-of-london-flagship-1',
    title: 'The Koh-i-Noor Diamond',
    museumName: 'Tower of London',
    city: 'London',
    date: 'c. 1304 CE',
    category: 'Royal Jewels',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/0b/Replica_of_the_Koh-i-Noor_%28cropped%29.jpg'
  },
  {
    id: 'louvre-museum-flagship-1',
    title: 'Mona Lisa (La Gioconda)',
    museumName: 'Louvre Museum',
    city: 'Paris',
    date: '1503–1519 CE',
    category: 'Paintings',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/ec/Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg'
  },
  {
    id: 'british-museum-flagship-1',
    title: 'The Rosetta Stone',
    museumName: 'British Museum',
    city: 'London',
    date: '196 BCE',
    category: 'Ancient Relics',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/23/Rosetta_Stone.JPG'
  },
  {
    id: 'grand-egyptian-museum-flagship-1',
    title: 'Gold Death Mask of Tutankhamun',
    museumName: 'Grand Egyptian Museum',
    city: 'Giza',
    date: '1323 BCE',
    category: 'Royal Jewels',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/27/CairoEgMuseumTaaMaskMostlyPhotographed.jpg'
  },
  {
    id: 'government-museum-chennai-flagship-1',
    title: 'Chola Bronze Nataraja',
    museumName: 'Government Museum, Chennai',
    city: 'Chennai',
    date: '11th Century CE',
    category: 'Sculptures',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/bf/Shiva_as_the_Lord_of_Dance_LACMA_edit.jpg'
  },
  {
    id: 'national-museum-new-delhi-flagship-1',
    title: 'Dancing Girl of Mohenjo-daro',
    museumName: 'National Museum, New Delhi',
    city: 'New Delhi',
    date: 'c. 2300–1750 BCE',
    category: 'Sculptures',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/0b/Dancing_girl_of_Mohenjo-daro.jpg'
  }
];

export const FeaturedTreasuresStrip: React.FC = () => {
  return (
    <section className="relative w-full py-12 sm:py-16 border-y border-gold/15 bg-obsidian-950/60 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Strip Header */}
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
            Direct access to humankind’s most legendary surviving masterworks across world institutions.
          </p>
        </div>

        {/* Horizontal Grid / Carousel */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
          {FEATURED_TREASURES.map((item, idx) => (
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
                {/* Photo */}
                <div className="relative aspect-square w-full bg-obsidian-950 overflow-hidden p-2 flex items-center justify-center">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-108 filter contrast-105"
                  />
                  <div className="absolute top-2 left-2 flex items-center space-x-1 px-2 py-0.5 rounded-full bg-gold/90 text-obsidian-950 text-[9px] font-bold tracking-wider uppercase shadow">
                    <Crown className="w-2.5 h-2.5" />
                    <span>Icon</span>
                  </div>
                </div>

                {/* Details */}
                <div className="p-3 flex-1 flex flex-col justify-between border-t border-gold/10">
                  <div>
                    <span className="text-[10px] text-gold uppercase tracking-wider block font-semibold mb-1 line-clamp-1">
                      {item.museumName}
                    </span>
                    <h4 className="font-serif text-xs sm:text-sm font-bold text-ivory group-hover:text-gold-light transition-colors line-clamp-2 mb-2">
                      {item.title}
                    </h4>
                  </div>

                  <div className="pt-2 border-t border-gold/10 flex items-center justify-between text-[11px] text-ivory-dim">
                    <span className="text-gold-warm font-medium">{item.date}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-gold group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};
