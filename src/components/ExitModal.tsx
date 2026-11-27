import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Landmark, Heart, X, RotateCcw } from 'lucide-react';

interface ExitModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExitModal: React.FC<ExitModalProps> = ({ isOpen, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-obsidian-950/90 backdrop-blur-xl"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-lg bg-obsidian-900 border border-gold/30 rounded-2xl p-8 sm:p-10 shadow-gold-glow-lg text-center overflow-hidden"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-5 right-5 text-ivory-dim hover:text-gold transition-colors p-1 rounded-full hover:bg-gold/10"
              aria-label="Close Farewell Window"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Gold Icon */}
            <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-tr from-gold-deep to-gold p-0.5 shadow-gold-glow mb-6 flex items-center justify-center">
              <div className="w-full h-full rounded-full bg-obsidian-950 flex items-center justify-center">
                <Landmark className="w-8 h-8 text-gold" />
              </div>
            </div>

            {/* Farewell Message */}
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-ivory mb-3">
              Thank you for visiting <br />
              <span className="italic font-normal gold-gradient-text">
                The Digital Museum
              </span>
            </h3>

            <div className="inline-flex items-center space-x-1.5 text-xs text-gold/90 font-medium tracking-widest uppercase mb-4">
              <Heart className="w-3.5 h-3.5 text-gold fill-gold" />
              <span>Come Again Soon!</span>
            </div>

            <p className="text-ivory-muted text-sm leading-relaxed mb-8">
              "History is the memory of the human soul. May the masterworks you explored today illuminate your journey until our corridors welcome you once again."
            </p>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={onClose}
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-full bg-gradient-to-r from-gold-deep via-gold to-gold-warm text-obsidian-950 font-semibold text-xs tracking-widest uppercase shadow-gold-glow hover:shadow-gold-glow-lg transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Resume Browsing</span>
              </button>

              <button
                onClick={() => {
                  onClose();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full sm:w-auto px-6 py-3 rounded-full border border-gold/30 hover:border-gold/60 text-ivory hover:text-gold text-xs tracking-widest uppercase transition-colors"
              >
                Return to Gallery Top
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
