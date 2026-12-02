import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { EntranceOverlay } from './components/EntranceOverlay';
import { ExitModal } from './components/ExitModal';
import { BackToTopButton } from './components/BackToTopButton';
import { VoiceNavigator } from './components/VoiceNavigator';
import { VoiceProvider, useVoiceGuide } from './context/VoiceContext';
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

export const AppContent: React.FC = () => {
  const [showEntrance, setShowEntrance] = useState(true);
  const [isExitOpen, setIsExitOpen] = useState(false);
  const { registerOpenExit, registerDismissEntrance } = useVoiceGuide();

  useEffect(() => {
    registerOpenExit(() => setIsExitOpen(true));
    registerDismissEntrance(() => setShowEntrance(false));
  }, [registerOpenExit, registerDismissEntrance]);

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
    <div className="min-h-screen bg-obsidian text-ivory flex flex-col font-sans selection:bg-gold/30 selection:text-gold-light relative">
      <ScrollToTop />

      {/* 1. Brighter Translucent Atmospheric Museum Background Layer (opacity-30) */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div 
          className="absolute inset-0 bg-fixed bg-cover bg-center filter brightness-110 contrast-110 opacity-[0.30]"
          style={{ backgroundImage: `url('https://upload.wikimedia.org/wikipedia/commons/6/66/Louvre_Museum_Wikimedia_Commons.jpg')` }}
        />
        {/* Lighter Vignette so Architecture Remains Clearly Visible Around Museum Cards */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B0D10]/55 via-[#0B0D10]/40 to-[#0B0D10]/70" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[700px] bg-gradient-radial from-gold/15 via-gold/5 to-transparent blur-3xl" />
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

      {/* Global Accessible Hands-Free Voice Guide & Navigator */}
      <VoiceNavigator />

      {/* Floating Back-to-Top Gold Button */}
      <BackToTopButton />

      {/* Footer */}
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <VoiceProvider>
        <AppContent />
      </VoiceProvider>
    </BrowserRouter>
  );
};

export default App;
