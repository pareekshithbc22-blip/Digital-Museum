import React from 'react';
import { Link } from 'react-router-dom';
import { Landmark, Heart, Shield, Sparkles } from 'lucide-react';
import { MUSEUMS } from '../data/museums';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-gold/20 bg-obsidian-950 text-ivory pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-gold/10">
          
          {/* Col 1: Brand & Mission */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-gold-deep to-gold p-0.5 flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-obsidian-950 flex items-center justify-center">
                  <Landmark className="w-4 h-4 text-gold" />
                </div>
              </div>
              <span className="font-serif text-xl font-bold tracking-tight text-ivory">
                The Digital Museum
              </span>
            </div>

            <p className="text-ivory-dim text-sm max-w-md leading-relaxed">
              Human history. Without borders. Preserving the shared artistic, architectural, and intellectual achievements of humankind across 25 world-famous institutions and 5,000+ verified artifacts.
            </p>

            <div className="flex items-center space-x-2 text-xs text-gold/80 pt-2">
              <Shield className="w-3.5 h-3.5 text-gold" />
              <span>Public Domain & Open Access Cultural Heritage Project</span>
            </div>
          </div>

          {/* Col 2: Featured Institutions */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-gold mb-4">
              Flagship Museums
            </h4>
            <ul className="space-y-2 text-xs text-ivory-dim">
              <li>
                <Link to="/museum/louvre-museum" className="hover:text-gold transition-colors">
                  Louvre Museum (Paris)
                </Link>
              </li>
              <li>
                <Link to="/museum/tower-of-london" className="hover:text-gold transition-colors">
                  Tower of London (London)
                </Link>
              </li>
              <li>
                <Link to="/museum/national-museum-new-delhi" className="hover:text-gold transition-colors">
                  National Museum (New Delhi)
                </Link>
              </li>
              <li>
                <Link to="/museum/grand-egyptian-museum" className="hover:text-gold transition-colors">
                  Grand Egyptian Museum (Giza)
                </Link>
              </li>
              <li>
                <Link to="/museum/the-metropolitan-museum-of-art" className="hover:text-gold transition-colors">
                  The Met (New York)
                </Link>
              </li>
              <li>
                <Link to="/museum/uffizi-gallery" className="hover:text-gold transition-colors">
                  Uffizi Gallery (Florence)
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Curatorial Standards */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-gold mb-4">
              Curatorial Standards
            </h4>
            <ul className="space-y-2 text-xs text-ivory-dim">
              <li className="flex items-center space-x-1.5">
                <Sparkles className="w-3 h-3 text-gold" />
                <span>Mandatory Historical Dates</span>
              </li>
              <li className="flex items-center space-x-1.5">
                <Sparkles className="w-3 h-3 text-gold" />
                <span>High-Resolution Photo Archives</span>
              </li>
              <li className="flex items-center space-x-1.5">
                <Sparkles className="w-3 h-3 text-gold" />
                <span>Wikidata & Wikipedia Integration</span>
              </li>
              <li className="flex items-center space-x-1.5">
                <Sparkles className="w-3 h-3 text-gold" />
                <span>Zero Broken Image Fallbacks</span>
              </li>
              <li className="flex items-center space-x-1.5">
                <Sparkles className="w-3 h-3 text-gold" />
                <span>200+ Dated Items Per Wing</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Credits */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-ivory-dark gap-4">
          <p>© {new Date().getFullYear()} The Digital Museum. All open-access cultural assets attributed to their respective international institutions.</p>
          <div className="flex items-center space-x-1.5 text-ivory-dim">
            <span>Curated with</span>
            <Heart className="w-3.5 h-3.5 text-gold fill-gold" />
            <span>for global heritage enthusiasts</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
