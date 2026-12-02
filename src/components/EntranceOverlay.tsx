import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Landmark, Sparkles, ArrowRight, Mic } from 'lucide-react';
import artifactsSummary from '../data/artifactsSummary.json';
import { useVoiceGuide } from '../context/VoiceContext';

interface EntranceOverlayProps {
  onDismiss: () => void;
}

export const EntranceOverlay: React.FC<EntranceOverlayProps> = ({ onDismiss }) => {
  const [isClosing, setIsClosing] = useState(false);
  const [isRendered, setIsRendered] = useState(true);
  const { enableVoiceGuide } = useVoiceGuide();

  const totalMuseumsCount = artifactsSummary.totalMuseums || 32;
  const totalArtifactsCount = artifactsSummary.totalArtifacts || 0;

  // 36 floating warm golden dust particles drifting through the gallery entrance light
  const dustParticles = useMemo(() => {
    return Array.from({ length: 36 }).map((_, i) => ({
      id: i,
      x: (i * 19 + 7) % 96 + 2,
      y: (i * 29 + 11) % 92 + 4,
      size: (i % 3) + 1.5,
      duration: 3.4 + (i % 5) * 0.7,
      delay: (i % 6) * 0.3,
      opacity: 0.25 + (i % 5) * 0.14
    }));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      triggerClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const triggerClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      setIsRendered(false);
      onDismiss();
    }, 1050);
  };

  if (!isRendered) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden pointer-events-auto"
      style={{ perspective: '1600px' }}
    >
      {/* Warm Golden Gallery Light Flood Revealed as Double Doors Swing Open */}
      <motion.div
        initial={{ opacity: 0.25 }}
        animate={{ opacity: isClosing ? 1 : 0.4 }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
        className="absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,_rgba(244,213,128,0.34)_0%,_rgba(212,175,55,0.12)_38%,_rgba(11,13,16,0.92)_85%)] pointer-events-none"
      />

      {/* Left Grand Architectural Double Door (swings open outward cleanly, NO central solid gold bar) */}
      <motion.div
        initial={{ rotateY: 0, x: 0 }}
        animate={{
          rotateY: isClosing ? -72 : 0,
          x: isClosing ? '-100%' : 0
        }}
        transition={{ duration: 1.0, ease: [0.65, 0, 0.35, 1] }}
        style={{ transformOrigin: 'left center' }}
        className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-r from-[#07090C] via-[#0E1117] to-[#12161E] z-20 overflow-hidden shadow-[20px_0_60px_rgba(0,0,0,0.85)]"
      >
        {/* Recessed Classical Architectural Door Coffer Moldings */}
        <div className="absolute inset-6 sm:inset-12 border border-gold/15 rounded-sm pointer-events-none">
          <div className="absolute inset-4 border border-gold/10 rounded-sm" />
          <div className="absolute top-8 right-6 w-2.5 h-16 rounded-full border border-gold/30 bg-gradient-to-b from-gold/30 via-gold/15 to-gold/30 opacity-60 hidden sm:block" />
        </div>
        {/* Subtle Warm Inner Shadow Edge (replaces old vertical line) */}
        <div className="absolute top-0 right-0 bottom-0 w-8 bg-gradient-to-l from-black/70 to-transparent pointer-events-none" />
      </motion.div>

      {/* Right Grand Architectural Double Door */}
      <motion.div
        initial={{ rotateY: 0, x: 0 }}
        animate={{
          rotateY: isClosing ? 72 : 0,
          x: isClosing ? '100%' : 0
        }}
        transition={{ duration: 1.0, ease: [0.65, 0, 0.35, 1] }}
        style={{ transformOrigin: 'right center' }}
        className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-[#07090C] via-[#0E1117] to-[#12161E] z-20 overflow-hidden shadow-[-20px_0_60px_rgba(0,0,0,0.85)]"
      >
        {/* Recessed Classical Architectural Door Coffer Moldings */}
        <div className="absolute inset-6 sm:inset-12 border border-gold/15 rounded-sm pointer-events-none">
          <div className="absolute inset-4 border border-gold/10 rounded-sm" />
          <div className="absolute top-8 left-6 w-2.5 h-16 rounded-full border border-gold/30 bg-gradient-to-b from-gold/30 via-gold/15 to-gold/30 opacity-60 hidden sm:block" />
        </div>
        <div className="absolute top-0 left-0 bottom-0 w-8 bg-gradient-to-r from-black/70 to-transparent pointer-events-none" />
      </motion.div>

      {/* Warm Ambient Golden Dust Particles Drifting in Gallery Light */}
      <motion.div
        animate={{ opacity: isClosing ? 0 : 1 }}
        transition={{ duration: 0.55 }}
        className="absolute inset-0 z-30 pointer-events-none"
      >
        {dustParticles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ y: `${p.y}%`, x: `${p.x}%`, opacity: p.opacity, scale: 0.7 }}
            animate={{
              y: [`${p.y}%`, `${(p.y - 16 + 100) % 100}%`],
              x: [`${p.x}%`, `${(p.x + (p.id % 2 === 0 ? 3 : -3) + 100) % 100}%`],
              opacity: [p.opacity, p.opacity * 1.7, p.opacity * 0.4],
              scale: [0.7, 1.35, 0.7]
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: p.delay
            }}
            style={{ width: p.size, height: p.size }}
            className="absolute rounded-full bg-gold-light shadow-[0_0_10px_rgba(244,213,128,0.85)]"
          />
        ))}
      </motion.div>

      {/* Central Hero Emblem & Text Reveal */}
      <motion.div
        animate={{
          opacity: isClosing ? 0 : 1,
          scale: isClosing ? 1.06 : 1
        }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative z-30 flex items-center justify-center w-full h-full p-6 text-center"
      >
        <div className="max-w-2xl flex flex-col items-center">
          {/* Concentric Expanding Gold Halo Rings Behind Crest */}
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

          {/* Headline — Fixed Typo ("Welcome to The Digital Museum") */}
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

            <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-ivory">
              Welcome to <br />
              <span className="italic font-normal bg-gradient-to-r from-ivory via-gold to-ivory bg-[length:200%_auto] bg-clip-text text-transparent animate-shimmer">
                The Digital Museum
              </span>
            </h1>

            <p className="text-ivory-muted text-sm sm:text-base max-w-lg mx-auto leading-relaxed pt-2">
              Human history. Without borders. Step inside {totalMuseumsCount} world-famous institutions and examine{' '}
              {totalArtifactsCount > 0 ? totalArtifactsCount.toLocaleString() : 'thousands of'} verified historical masterworks from official museum archives.
            </p>
          </motion.div>

          {/* Enter Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-10 flex flex-col items-center space-y-4"
          >
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={triggerClose}
                className="group relative inline-flex items-center space-x-3 px-8 py-3.5 rounded-full bg-gradient-to-r from-gold-deep via-gold to-gold-warm text-obsidian-950 font-semibold text-sm tracking-widest uppercase shadow-gold-glow hover:shadow-gold-glow-lg transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <span>Open Gallery Doors</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                onClick={() => {
                  enableVoiceGuide();
                  triggerClose();
                }}
                aria-label="Enable Hands-Free Voice Guide (Shortcut V)"
                className="inline-flex items-center space-x-2 px-6 py-3.5 rounded-full bg-obsidian-950/90 hover:bg-gold/15 border border-gold/50 text-gold-light font-semibold text-xs tracking-widest uppercase transition-all cursor-pointer"
              >
                <Mic className="w-4 h-4 text-gold" />
                <span>Enable Voice Guide (V)</span>
              </button>
            </div>

            <div className="w-40 h-1 bg-obsidian-800 rounded-full overflow-hidden mt-3 border border-gold/20">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 3.0, ease: 'linear' }}
                className="h-full bg-gold rounded-full"
              />
            </div>
            <span className="text-[11px] text-ivory-dim tracking-wider uppercase">
              Doors opening in 3s
            </span>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};
