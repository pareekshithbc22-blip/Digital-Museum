import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Landmark, Sparkles, ArrowRight } from 'lucide-react';

interface EntranceOverlayProps {
  onDismiss: () => void;
}

export const EntranceOverlay: React.FC<EntranceOverlayProps> = ({ onDismiss }) => {
  const [isClosing, setIsClosing] = useState(false);
  const [isRendered, setIsRendered] = useState(true);

  // Generate 24 floating golden dust particles with fixed random offsets
  const dustParticles = useMemo(() => {
    return Array.from({ length: 24 }).map((_, i) => ({
      id: i,
      x: (i * 17) % 100, // 0 to 100% width
      y: (i * 23) % 100, // 0 to 100% height
      size: (i % 3) + 2, // 2 to 4px
      duration: 3 + (i % 4) * 0.8,
      delay: (i % 5) * 0.4,
      opacity: 0.3 + (i % 5) * 0.15
    }));
  }, []);

  useEffect(() => {
    // Auto transition smoothly after 2.8 seconds
    const timer = setTimeout(() => {
      triggerClose();
    }, 2800);

    return () => clearTimeout(timer);
  }, []);

  const triggerClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    // Golden gate split transition takes 850ms
    setTimeout(() => {
      setIsRendered(false);
      onDismiss();
    }, 850);
  };

  if (!isRendered) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden pointer-events-auto">
      {/* 1. Left Golden Gate Door */}
      <motion.div
        initial={{ x: 0 }}
        animate={{ x: isClosing ? '-100%' : 0 }}
        transition={{ duration: 0.85, ease: [0.65, 0, 0.35, 1] }}
        className="absolute top-0 left-0 w-1/2 h-full bg-[#0B0D10] border-r border-gold/40 shadow-2xl z-20 flex flex-col justify-between"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian-950 to-[#0F1218] opacity-90" />
        <div className="absolute top-0 right-0 bottom-0 w-1 bg-gradient-to-b from-transparent via-gold to-transparent opacity-70" />
      </motion.div>

      {/* 2. Right Golden Gate Door */}
      <motion.div
        initial={{ x: 0 }}
        animate={{ x: isClosing ? '100%' : 0 }}
        transition={{ duration: 0.85, ease: [0.65, 0, 0.35, 1] }}
        className="absolute top-0 right-0 w-1/2 h-full bg-[#0B0D10] border-l border-gold/40 shadow-2xl z-20 flex flex-col justify-between"
      >
        <div className="absolute inset-0 bg-gradient-to-l from-obsidian via-obsidian-950 to-[#0F1218] opacity-90" />
        <div className="absolute top-0 left-0 bottom-0 w-1 bg-gradient-to-b from-transparent via-gold to-transparent opacity-70" />
      </motion.div>

      {/* 3. Floating Golden Dust Particles Layer */}
      <motion.div 
        animate={{ opacity: isClosing ? 0 : 1 }}
        transition={{ duration: 0.4 }}
        className="absolute inset-0 z-30 pointer-events-none"
      >
        {dustParticles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ y: `${p.y}%`, x: `${p.x}%`, opacity: p.opacity, scale: 0.8 }}
            animate={{
              y: [`${p.y}%`, `${(p.y - 18 + 100) % 100}%`],
              opacity: [p.opacity, p.opacity * 1.5, p.opacity * 0.5],
              scale: [0.8, 1.2, 0.8]
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: p.delay
            }}
            style={{ width: p.size, height: p.size }}
            className="absolute rounded-full bg-gold shadow-[0_0_8px_rgba(212,175,55,0.8)]"
          />
        ))}
      </motion.div>

      {/* 4. Central Hero Emblem & Text Reveal Content */}
      <motion.div
        animate={{
          opacity: isClosing ? 0 : 1,
          scale: isClosing ? 0.95 : 1
        }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative z-30 flex items-center justify-center w-full h-full p-6 text-center"
      >
        <div className="max-w-2xl flex flex-col items-center">
          
          {/* Concentric Expanding Gold Rings Behind Emblem */}
          <div className="relative flex items-center justify-center mb-8">
            <motion.div
              animate={{ scale: [1, 1.45, 1], opacity: [0.4, 0.1, 0.4] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute w-36 h-36 rounded-full border border-gold/30 pointer-events-none"
            />
            <motion.div
              animate={{ scale: [1, 1.75, 1], opacity: [0.3, 0.05, 0.3] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
              className="absolute w-48 h-48 rounded-full border border-gold/20 pointer-events-none"
            />
            <motion.div
              animate={{ scale: [1, 2.1, 1], opacity: [0.2, 0, 0.2] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
              className="absolute w-60 h-60 rounded-full border border-gold/10 pointer-events-none"
            />

            {/* Central Museum Crest Icon */}
            <motion.div
              initial={{ scale: 0.7, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="relative w-20 h-20 rounded-full bg-gradient-to-tr from-gold-deep via-gold to-gold-light p-0.5 shadow-gold-glow-lg"
            >
              <div className="w-full h-full rounded-full bg-obsidian-950 flex items-center justify-center">
                <Landmark className="w-10 h-10 text-gold" />
              </div>
            </motion.div>
          </div>

          {/* Golden Reveal Headline with Shimmer Sweep */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="space-y-4"
          >
            <div className="inline-flex items-center space-x-2 text-xs sm:text-sm uppercase tracking-[0.3em] text-gold font-medium px-4 py-1.5 rounded-full bg-gold/10 border border-gold/30 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-gold animate-spin-slow" />
              <span>Global Heritage Sanctuary</span>
              <Sparkles className="w-3.5 h-3.5 text-gold animate-spin-slow" />
            </div>

            {/* Title with Gold Shimmer Sweep */}
            <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-ivory">
              Welcome to the <br />
              <span className="italic font-normal bg-gradient-to-r from-ivory via-gold to-ivory bg-[length:200%_auto] bg-clip-text text-transparent animate-shimmer">
                The Digital Museum
              </span>
            </h1>

            <p className="text-ivory-muted text-sm sm:text-base max-w-lg mx-auto leading-relaxed pt-2">
              Human history. Without borders. Step inside 25 world-famous institutions and examine 14,000+ verified historical masterworks in high resolution.
            </p>
          </motion.div>

          {/* Enter Button & Golden Gate Trigger */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-10 flex flex-col items-center space-y-4"
          >
            <button
              onClick={triggerClose}
              className="group relative inline-flex items-center space-x-3 px-8 py-3.5 rounded-full bg-gradient-to-r from-gold-deep via-gold to-gold-warm text-obsidian-950 font-semibold text-sm tracking-widest uppercase shadow-gold-glow hover:shadow-gold-glow-lg transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
            >
              <span>Enter Gallery</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>

            {/* Auto-enter progress timer bar */}
            <div className="w-40 h-1 bg-obsidian-800 rounded-full overflow-hidden mt-3 border border-gold/20">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 2.8, ease: 'linear' }}
                className="h-full bg-gold rounded-full"
              />
            </div>
            <span className="text-[11px] text-ivory-dim tracking-wider uppercase">
              Auto-entering in 3s
            </span>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};
