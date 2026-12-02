import React from 'react';
import { Mic, MicOff, Volume2, VolumeX, HelpCircle, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';
import { useVoiceGuide } from '../context/VoiceContext';

const GoldenAudioWave: React.FC<{ dark?: boolean }> = ({ dark = false }) => (
  <span className="inline-flex items-end gap-[2px] h-3.5 px-0.5" aria-hidden="true">
    {[0.45, 0.9, 0.6, 1, 0.5].map((peak, i) => (
      <motion.span
        key={i}
        className={`w-[2.5px] rounded-full ${dark ? 'bg-obsidian-950' : 'bg-gold'}`}
        animate={{ height: ['28%', `${Math.round(peak * 100)}%`, '35%'] }}
        transition={{
          duration: 0.55 + i * 0.08,
          repeat: Infinity,
          repeatType: 'mirror',
          ease: 'easeInOut',
          delay: i * 0.09
        }}
      />
    ))}
  </span>
);

export const VoiceNavigator: React.FC = () => {
  const {
    isVoiceActive,
    isListening,
    isSpeaking,
    isSupported,
    lastTranscript,
    toggleVoiceGuide,
    stopSpeaking,
    repeatLast,
    speakHelp
  } = useVoiceGuide();

  if (!isSupported) return null;

  return (
    <aside
      aria-label="Hands-Free Voice Guide and Navigator"
      className="fixed bottom-5 left-5 z-50 flex flex-col items-start space-y-2 max-w-sm"
    >
      {/* Live Accessible Status / Transcript Bubble */}
      {isVoiceActive && (
        <div
          role="status"
          aria-live="polite"
          className="px-3.5 py-2.5 rounded-2xl bg-[#0B0D10]/95 border border-gold/40 shadow-gold-glow backdrop-blur-xl text-xs text-ivory space-y-1"
        >
          <div className="flex items-center space-x-2 text-gold font-semibold uppercase tracking-wider text-[10px]">
            {isSpeaking ? (
              <GoldenAudioWave />
            ) : (
              <span
                className={`w-2 h-2 rounded-full ${
                  isListening ? 'bg-emerald-400 animate-ping' : 'bg-gold'
                }`}
              />
            )}
            <span>
              {isSpeaking
                ? 'Narrating Museum Guide...'
                : isListening
                ? 'Listening for Voice Command...'
                : 'Voice Guide Ready'}
            </span>
          </div>
          {lastTranscript && (
            <p className="text-[11px] text-ivory-dim line-clamp-1">
              Heard: <span className="text-gold-light">"{lastTranscript}"</span>
            </p>
          )}
        </div>
      )}

      {/* Floating Voice Control Bar */}
      <div className="flex items-center space-x-1.5 p-1.5 rounded-full bg-[#0B0D10]/95 border border-gold/45 shadow-gold-glow backdrop-blur-xl">
        <button
          onClick={toggleVoiceGuide}
          aria-pressed={isVoiceActive}
          aria-label={isVoiceActive ? 'Disable Voice Guide (Press V)' : 'Enable Voice Guide (Press V)'}
          title="Toggle Hands-Free Voice Guide (Shortcut: V)"
          className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            isVoiceActive
              ? 'bg-gradient-to-r from-gold-deep via-gold to-gold-warm text-obsidian-950 shadow-gold-glow'
              : 'bg-gold/15 hover:bg-gold/25 text-gold-light border border-gold/30'
          }`}
        >
          {isVoiceActive ? (
            <>
              {isSpeaking ? <GoldenAudioWave dark /> : <Mic className="w-3.5 h-3.5 animate-pulse" />}
              <span>{isSpeaking ? 'Curator Speaking' : 'Voice Guide On (V)'}</span>
            </>
          ) : (
            <>
              <MicOff className="w-3.5 h-3.5" />
              <span>Voice Guide (V)</span>
            </>
          )}
        </button>

        {isVoiceActive && (
          <>
            <button
              onClick={stopSpeaking}
              disabled={!isSpeaking}
              aria-label="Stop Speaking (Escape)"
              title="Stop Reading (Shortcut: Esc)"
              className="p-2 rounded-full text-ivory hover:text-gold hover:bg-gold/10 disabled:opacity-35 transition-colors cursor-pointer"
            >
              {isSpeaking ? <VolumeX className="w-4 h-4 text-gold" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              onClick={repeatLast}
              aria-label="Repeat Last Narration"
              title="Repeat Last Narration"
              className="p-2 rounded-full text-ivory hover:text-gold hover:bg-gold/10 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={speakHelp}
              aria-label="Voice Command Help"
              title="Hear Voice Commands"
              className="p-2 rounded-full text-ivory hover:text-gold hover:bg-gold/10 transition-colors cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </aside>
  );
};
