import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { EntranceOverlay } from './components/EntranceOverlay';
import { ExitModal } from './components/ExitModal';
import { BackToTopButton } from './components/BackToTopButton';
import { HomePage } from './pages/HomePage';
import { MuseumPage } from './pages/MuseumPage';
import { ArtifactPage } from './pages/ArtifactPage';
import { AnimatePresence, motion } from 'framer-motion';

// Scroll to top helper on route change
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

// Animated Page Wrapper for smooth route transitions
const AnimatedRoutes: React.FC = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Layer 1 — Landing Hero & Country/Museum Directory */}
        <Route
          path="/"
          element={
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            >
              <HomePage />
            </motion.div>
          }
        />

        {/* Layer 2 — Dedicated Museum Page */}
        <Route
          path="/museum/:slug"
          element={
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            >
              <MuseumPage />
            </motion.div>
          }
        />

        {/* Layer 3 — Dedicated Artifact Detail Page */}
        <Route
          path="/artifact/:id"
          element={
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            >
              <ArtifactPage />
            </motion.div>
          }
        />

        {/* Catch-all redirect to Home */}
        <Route path="*" element={<HomePage />} />
      </Routes>
    </AnimatePresence>
  );
};

export const App: React.FC = () => {
  const [showEntrance, setShowEntrance] = useState(true);
  const [isExitOpen, setIsExitOpen] = useState(false);

  // Exit-Intent Listener (triggers when mouse leaves viewport near top)
  useEffect(() => {
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 5) {
        setIsExitOpen(true);
      }
    };

    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, []);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-obsidian text-ivory flex flex-col font-sans selection:bg-gold/30 selection:text-gold-light relative">
        <ScrollToTop />

        {/* 1. Dark Luxury Obsidian Marble & Soft Warm-Gold Ambient Radial Lighting */}
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#0B0D10]">
          {/* Subtle Obsidian Stone/Marble Veining Texture */}
          <div
            className="absolute inset-0 opacity-[0.22]"
            style={{
              backgroundImage: `radial-gradient(ellipse 80% 60% at 15% 15%, rgba(212, 175, 55, 0.08) 0%, transparent 60%), radial-gradient(ellipse 70% 55% at 85% 75%, rgba(170, 130, 28, 0.07) 0%, transparent 65%), repeating-linear-gradient(125deg, rgba(255,255,255,0.015) 0px, rgba(255,255,255,0.015) 1px, transparent 1px, transparent 64px), repeating-linear-gradient(35deg, rgba(212,175,55,0.018) 0px, rgba(212,175,55,0.018) 1px, transparent 1px, transparent 96px)`,
            }}
          />
          <svg
            aria-hidden="true"
            className="absolute inset-0 w-full h-full opacity-[0.14] mix-blend-screen"
            xmlns="http://www.w3.org/2000/svg"
          >
            <filter id="obsidian-marble-noise">
              <feTurbulence type="fractalNoise" baseFrequency="0.009 0.016" numOctaves="4" seed="7" result="noise" />
              <feColorMatrix type="matrix" values="0.35 0 0 0 0.04  0.30 0 0 0 0.04  0.18 0 0 0 0.05  0 0 0 0.55 0" />
            </filter>
            <rect width="100%" height="100%" filter="url(#obsidian-marble-noise)" />
          </svg>
          {/* Soft Warm-Gold Ambient Gallery Lighting */}
          <div className="absolute top-[18%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1050px] h-[720px] bg-gradient-radial from-gold/12 via-gold/[0.04] to-transparent blur-3xl" />
          <div className="absolute bottom-[-10%] right-[8%] w-[640px] h-[640px] bg-gradient-radial from-gold-deep/10 via-transparent to-transparent blur-3xl" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B0D10]/30 via-transparent to-[#0B0D10]/70" />
        </div>

        {/* Animated Site Entrance Overlay */}
        {showEntrance && (
          <EntranceOverlay onDismiss={() => setShowEntrance(false)} />
        )}

        {/* Top Navbar */}
        <div className="relative z-40">
          <Navbar onOpenExit={() => setIsExitOpen(true)} />
        </div>

        {/* Animated Exit Farewell Modal */}
        <ExitModal isOpen={isExitOpen} onClose={() => setIsExitOpen(false)} />

        {/* Main Routed Layers with AnimatePresence */}
        <main className="flex-1 relative z-10">
          <AnimatedRoutes />
        </main>

        {/* Floating Back-to-Top Gold Button */}
        <BackToTopButton />

        {/* Footer */}
        <div className="relative z-10">
          <Footer />
        </div>
      </div>
    </BrowserRouter>
  );
};

export default App;
