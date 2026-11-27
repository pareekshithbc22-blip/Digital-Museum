import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Landmark, Compass, LogOut } from 'lucide-react';

interface NavbarProps {
  onOpenExit: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenExit }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleDirectoryClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (location.pathname === '/') {
      const el = document.getElementById('directory');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate('/#directory');
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gold/20 bg-obsidian-950/90 backdrop-blur-md transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand */}
        <Link 
          to="/" 
          className="group flex items-center space-x-3.5 focus:outline-none focus:ring-1 focus:ring-gold/50 rounded-lg p-1"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold-warm via-gold to-gold-deep p-0.5 shadow-gold-glow flex items-center justify-center transition-transform group-hover:scale-105">
            <div className="w-full h-full rounded-full bg-obsidian-950 flex items-center justify-center">
              <Landmark className="w-5 h-5 text-gold group-hover:text-gold-light transition-colors" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-lg sm:text-xl font-bold tracking-tight text-ivory group-hover:text-gold-light transition-colors">
              The Digital Museum
            </span>
            <span className="text-[10px] sm:text-xs text-gold/80 tracking-widest uppercase font-medium">
              A Collection of Human History
            </span>
          </div>
        </Link>

        {/* Navigation Actions */}
        <div className="flex items-center space-x-3 sm:space-x-6">
          <a
            href="#directory"
            onClick={handleDirectoryClick}
            className="group flex items-center space-x-2 text-xs sm:text-sm font-medium tracking-wider text-ivory/80 hover:text-gold transition-colors py-2 px-3 rounded-md hover:bg-gold/5 border border-transparent hover:border-gold/20"
          >
            <span className="text-gold font-bold">•</span>
            <Compass className="w-4 h-4 text-gold/70 group-hover:text-gold transition-colors" />
            <span className="tracking-widest uppercase text-xs">MUSEUM DIRECTORY</span>
          </a>

          <button
            onClick={onOpenExit}
            className="flex items-center space-x-2 text-xs sm:text-sm font-semibold tracking-wider text-gold-light hover:text-white bg-gold/10 hover:bg-gold/25 border border-gold/40 hover:border-gold px-4 py-2 rounded-full transition-all shadow-sm hover:shadow-gold-glow"
          >
            <LogOut className="w-4 h-4 text-gold" />
            <span className="tracking-widest uppercase text-xs">EXIT MUSEUM</span>
          </button>
        </div>
      </div>
    </header>
  );
};
