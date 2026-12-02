import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getAllMuseums } from '../utils/dataLoader';
import { Artifact, Museum, MuseumCategory } from '../types';
import artifactsSummary from '../data/artifactsSummary.json';

interface MuseumVoiceState {
  museum: Museum & { artifactCount?: number };
  artifacts: Artifact[];
  filteredArtifacts: Artifact[];
  selectedCategory: 'All' | MuseumCategory;
  setSelectedCategory: (cat: 'All' | MuseumCategory) => void;
  resetFilters: () => void;
}

interface ArtifactVoiceState {
  artifact: Artifact;
  museum: Museum;
}

interface VoiceContextValue {
  isVoiceActive: boolean;
  isListening: boolean;
  isSpeaking: boolean;
  isSupported: boolean;
  lastTranscript: string;
  lastResponse: string;
  toggleVoiceGuide: () => void;
  enableVoiceGuide: () => void;
  stopSpeaking: () => void;
  speak: (text: string, interrupt?: boolean) => void;
  repeatLast: () => void;
  speakHelp: () => void;
  registerMuseumState: (state: MuseumVoiceState | null) => void;
  registerArtifactState: (state: ArtifactVoiceState | null) => void;
  registerOpenExit: (fn: () => void) => void;
  registerDismissEntrance: (fn: () => void) => void;
}

const VoiceContext = createContext<VoiceContextValue | null>(null);

const MUSEUM_ALIASES: Record<string, string[]> = {
  'the-metropolitan-museum-of-art': ['met', 'metropolitan', 'the met', 'met museum'],
  'national-gallery-of-art': ['national gallery of art', 'nga', 'washington gallery'],
  'cleveland-museum-of-art': ['cleveland', 'cleveland museum'],
  'j-paul-getty-museum': ['getty', 'paul getty', 'getty museum', 'getty center'],
  'minneapolis-institute-of-art': ['minneapolis', 'mia minneapolis'],
  'smithsonian-asian-art': ['smithsonian asian', 'freer', 'sackler', 'asian art'],
  'smithsonian-american-art': ['smithsonian american art', 'saam'],
  'cooper-hewitt-smithsonian': ['cooper hewitt', 'design museum'],
  'smithsonian-american-history': ['american history', 'smithsonian history'],
  'victoria-and-albert-museum': ['v and a', 'v&a', 'victoria and albert', 'victoria albert'],
  'national-gallery-london': ['national gallery london', 'london national gallery'],
  'fitzwilliam-museum': ['fitzwilliam', 'cambridge'],
  'louvre-museum': ['louvre', 'musee du louvre'],
  'rijksmuseum': ['rijksmuseum', 'amsterdam'],
  'statens-museum-for-kunst': ['statens', 'denmark', 'copenhagen', 'smk'],
  'pergamon-museum': ['pergamon', 'berlin antiquities'],
  'neues-museum-berlin': ['neues museum', 'egyptian museum berlin'],
  'bode-museum-berlin': ['bode museum', 'bode'],
  'gemaeldegalerie-berlin': ['gemaldegalerie', 'gemaeldegalerie'],
  'muenzkabinett-berlin': ['munzkabinett', 'muenzkabinett', 'coin cabinet'],
  'museum-fuer-asiatische-kunst': ['asiatische kunst', 'humboldt'],
  'kunsthistorisches-museum': ['kunsthistorisches', 'vienna', 'khm'],
  'national-archaeological-museum-athens': ['athens', 'greek museum', 'archaeological museum'],
  'tokyo-national-museum': ['tokyo', 'tokyo national'],
  'kyoto-national-museum': ['kyoto', 'kyoto national'],
  'nara-national-museum': ['nara', 'nara national'],
  'kyushu-national-museum': ['kyushu', 'dazaifu'],
  'national-palace-museum': ['palace museum', 'taipei', 'taiwan'],
  'asian-civilisations-museum': ['asian civilisations', 'singapore', 'acm'],
  'museum-of-islamic-art-doha': ['islamic art', 'doha', 'qatar', 'mia doha'],
  'te-papa-tongarewa': ['te papa', 'wellington', 'new zealand'],
  'national-museum-of-australia': ['australia', 'canberra']
};

function normalizeStr(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function findMatchingMuseum(query: string, museums: (Museum & { artifactCount?: number })[]) {
  const q = normalizeStr(query);
  if (!q || q.length < 3) return null;

  // Exact or substring match on name/slug/aliases
  let best: { museum: Museum & { artifactCount?: number }; score: number } | null = null;
  for (const m of museums) {
    const normName = normalizeStr(m.name);
    const normCity = normalizeStr(m.city);
    const aliases = (MUSEUM_ALIASES[m.slug] || []).map(normalizeStr);

    let score = 0;
    if (normName === q || aliases.includes(q)) score = 100;
    else if (normName.includes(q) && q.length >= 4) score = 80 + q.length;
    else if (q.includes(normName)) score = 85;
    else {
      for (const al of aliases) {
        if (q.includes(al) || (al.includes(q) && q.length >= 4)) {
          score = Math.max(score, 75 + Math.min(al.length, 20));
        }
      }
      if (score === 0 && q.includes(normCity) && normCity.length >= 4) {
        score = 65;
      }
    }

    if (score > 0 && (!best || score > best.score)) {
      best = { museum: m, score };
    }
  }
  return best?.museum || null;
}

function findMatchingArtifact(query: string, artifacts: Artifact[]): Artifact | null {
  const q = normalizeStr(query);
  if (!q || q.length < 3) return null;

  const qWords = q.split(' ').filter((w) => w.length >= 3);
  let best: { item: Artifact; score: number } | null = null;

  for (const a of artifacts) {
    const t = normalizeStr(a.title);
    if (!t) continue;
    if (t === q) return a;
    if (t.includes(q)) {
      const sc = 90 + q.length;
      if (!best || sc > best.score) best = { item: a, score: sc };
      continue;
    }
    if (qWords.length > 0) {
      let hits = 0;
      for (const w of qWords) {
        if (t.includes(w)) hits++;
      }
      if (hits > 0) {
        const sc = (hits / qWords.length) * 60 + hits * 5;
        if (hits >= Math.ceil(qWords.length * 0.6) && (!best || sc > best.score)) {
          best = { item: a, score: sc };
        }
      }
    }
  }
  return best?.item || null;
}

const CATEGORY_PATTERNS: { cat: 'All' | MuseumCategory; words: string[] }[] = [
  { cat: 'All', words: ['all', 'everything', 'reset', 'clear'] },
  { cat: 'Paintings', words: ['painting', 'paintings', 'canvas', 'portrait', 'portraits'] },
  { cat: 'Sculptures', words: ['sculpture', 'sculptures', 'statue', 'statues', 'bronze', 'marble'] },
  { cat: 'Royal Jewels', words: ['jewel', 'jewels', 'crown', 'gold', 'jewelry', 'jewellery'] },
  { cat: 'Manuscripts', words: ['manuscript', 'manuscripts', 'book', 'books', 'scroll', 'codex', 'calligraphy'] },
  { cat: 'Weapons & Armor', words: ['weapon', 'weapons', 'armor', 'armour', 'sword', 'swords'] },
  { cat: 'Coins', words: ['coin', 'coins', 'numismatic', 'medal', 'medals'] },
  { cat: 'Ancient Relics', words: ['relic', 'relics', 'ancient', 'antiquity', 'ceramic', 'vase'] },
  { cat: 'Textiles', words: ['textile', 'textiles', 'carpet', 'tapestry', 'fabric', 'silk', 'clothing'] }
];

export const VoiceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [lastTranscript, setLastTranscript] = useState('');
  const [lastResponse, setLastResponse] = useState('');

  const museumStateRef = useRef<MuseumVoiceState | null>(null);
  const artifactStateRef = useRef<ArtifactVoiceState | null>(null);
  const openExitRef = useRef<(() => void) | null>(null);
  const dismissEntranceRef = useRef<(() => void) | null>(null);
  const recognitionRef = useRef<any>(null);
  const isVoiceActiveRef = useRef(false);
  const lastSpokenRef = useRef('');
  const narratedArtifactIdRef = useRef<string | null>(null);
  const announcedMuseumSlugRef = useRef<string | null>(null);

  const SpeechRecognitionAPI =
    typeof window !== 'undefined'
      ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      : null;

  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    isVoiceActiveRef.current = isVoiceActive;
  }, [isVoiceActive]);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  const speak = useCallback((text: string, interrupt = true) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (interrupt) {
      window.speechSynthesis.cancel();
    }
    lastSpokenRef.current = text;
    setLastResponse(text);

    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.98;
    utter.pitch = 1.0;
    utter.lang = 'en-US';
    utter.onstart = () => setIsSpeaking(true);
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utter);
  }, []);

  const repeatLast = useCallback(() => {
    if (lastSpokenRef.current) {
      speak(lastSpokenRef.current, true);
    } else {
      speak('Nothing has been narrated yet. Say help for voice commands.', true);
    }
  }, [speak]);

  const speakHelp = useCallback(() => {
    speak(
      'Voice commands available: Say open followed by any museum name, or list museums. Inside a museum, say how many artifacts, filter by paintings, sculptures, manuscripts, coins, or textiles, read top artifacts, or say open followed by an artifact title. On an artifact page, say stop reading, repeat, go back, go home, or exit museum.',
      true
    );
  }, [speak]);

  const handleCommand = useCallback(
    (rawSpeech: string) => {
      const cmd = normalizeStr(rawSpeech);
      if (!cmd) return;
      setLastTranscript(rawSpeech);

      // 1. Playback control
      if (/\b(stop reading|stop speaking|be quiet|silence|mute voice|shut up)\b/.test(cmd) || cmd === 'stop') {
        stopSpeaking();
        return;
      }
      if (/\b(repeat|say again|read again)\b/.test(cmd)) {
        repeatLast();
        return;
      }
      if (/\b(help|what can i say|commands)\b/.test(cmd)) {
        speakHelp();
        return;
      }

      // 2. Exit / Global navigation
      if (/\b(exit museum|close museum|leave museum|goodbye)\b/.test(cmd)) {
        openExitRef.current?.();
        speak('Thank you for visiting The Digital Museum. Come again soon!', true);
        return;
      }
      if (/\b(go home|home page|all museums|museum directory|main page)\b/.test(cmd)) {
        announcedMuseumSlugRef.current = null;
        narratedArtifactIdRef.current = null;
        navigate('/');
        speak('Returned to The Digital Museum Directory with 32 iconic museums.', true);
        return;
      }
      if (/\b(go back|back|previous page)\b/.test(cmd)) {
        if (location.pathname.startsWith('/artifact/') && artifactStateRef.current) {
          const mSlug = artifactStateRef.current.museum.slug;
          narratedArtifactIdRef.current = null;
          navigate(`/museum/${mSlug}`);
          return;
        }
        announcedMuseumSlugRef.current = null;
        navigate('/');
        speak('Returned to the Museum Directory.', true);
        return;
      }

      // 3. List museums
      const allMuseums = getAllMuseums();
      if (/\b(list museums|which museums|available museums|what museums)\b/.test(cmd)) {
        const sampleNames = allMuseums
          .slice(0, 10)
          .map((m) => `${m.name} in ${m.city}`)
          .join(', ');
        speak(
          `There are ${allMuseums.length} world historical museums, including ${sampleNames}, and 22 more. Say open followed by any museum name to enter.`,
          true
        );
        return;
      }

      // 4. Museum page context commands
      const mState = museumStateRef.current;
      if (location.pathname.startsWith('/museum/') && mState) {
        // Count question
        if (/\b(how many artifacts|how many items|how many objects|artifact count|total artifacts)\b/.test(cmd)) {
          const total = mState.artifacts.length;
          const filtered = mState.filteredArtifacts.length;
          if (mState.selectedCategory !== 'All' || filtered !== total) {
            speak(
              `There are ${total} total verified artifacts in ${mState.museum.name}. Currently showing ${filtered} filtered artifacts in ${mState.selectedCategory}.`,
              true
            );
          } else {
            speak(`There are ${total} verified pre-1920 historical artifacts in ${mState.museum.name}.`, true);
          }
          return;
        }

        // Category filtering
        const filterMatch = cmd.match(/\b(?:filter by|show only|show|category)\s+(.+)$/);
        if (filterMatch) {
          const target = filterMatch[1];
          for (const pat of CATEGORY_PATTERNS) {
            if (pat.words.some((w) => target.includes(w))) {
              mState.setSelectedCategory(pat.cat);
              if (pat.cat === 'All') {
                mState.resetFilters();
                speak(`Cleared filters. Showing all ${mState.artifacts.length} artifacts in ${mState.museum.name}.`, true);
              } else {
                const matchCount = mState.artifacts.filter((a) => a.category === pat.cat).length;
                speak(`Filtered by ${pat.cat}. Found ${matchCount} matching artifacts.`, true);
              }
              return;
            }
          }
        }

        // Read top artifacts
        if (/\b(read artifacts|read top artifacts|list artifacts|what artifacts|read items)\b/.test(cmd)) {
          const list = (mState.filteredArtifacts.length > 0 ? mState.filteredArtifacts : mState.artifacts).slice(0, 5);
          if (list.length === 0) {
            speak('No artifacts match the active filter. Say filter by all to reset.', true);
            return;
          }
          const summary = list
            .map((a, i) => `${i + 1}: ${a.title}, dated ${a.date}`)
            .join('. ');
          speak(`Reading the top ${list.length} artifacts: ${summary}. Say tell me about followed by an artifact title to open it.`, true);
          return;
        }

        // Open an artifact by name inside this museum
        const artQuery = cmd
          .replace(/^(?:open|show|tell me about|describe|read about|select)\s+/i, '')
          .trim();
        if (artQuery.length >= 3) {
          const matchedArt = findMatchingArtifact(artQuery, mState.filteredArtifacts.length ? mState.filteredArtifacts : mState.artifacts);
          if (matchedArt) {
            narratedArtifactIdRef.current = null;
            navigate(`/artifact/${matchedArt.id}`);
            return;
          }
        }
      }

      // 5. Navigate to any of the 32 museums globally
      const museumQuery = cmd
        .replace(/^(?:open|go to|enter|visit|navigate to|show me)\s+/i, '')
        .trim();
      const matchedMuseum = findMatchingMuseum(museumQuery, allMuseums);
      if (matchedMuseum) {
        dismissEntranceRef.current?.();
        announcedMuseumSlugRef.current = null; // trigger announcement once artifacts load
        navigate(`/museum/${matchedMuseum.slug}`);
        return;
      }

      speak(`I heard "${rawSpeech}", but could not match a museum or command. Say help for options.`, true);
    },
    [location.pathname, navigate, repeatLast, speak, speakHelp, stopSpeaking]
  );

  const startRecognition = useCallback(() => {
    if (!SpeechRecognitionAPI || recognitionRef.current) return;
    try {
      const rec = new SpeechRecognitionAPI();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => setIsListening(true);
      rec.onresult = (event: any) => {
        const last = event.results[event.results.length - 1];
        if (last && last.isFinal) {
          const transcript = last[0]?.transcript || '';
          handleCommand(transcript);
        }
      };
      rec.onerror = (err: any) => {
        if (err.error === 'not-allowed' || err.error === 'service-not-allowed') {
          setIsListening(false);
        }
      };
      rec.onend = () => {
        recognitionRef.current = null;
        if (isVoiceActiveRef.current) {
          setTimeout(() => {
            if (isVoiceActiveRef.current) startRecognition();
          }, 350);
        } else {
          setIsListening(false);
        }
      };

      recognitionRef.current = rec;
      rec.start();
    } catch {
      setIsListening(false);
    }
  }, [SpeechRecognitionAPI, handleCommand]);

  const stopRecognition = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const enableVoiceGuide = useCallback(() => {
    setIsVoiceActive(true);
    isVoiceActiveRef.current = true;
    dismissEntranceRef.current?.();
    startRecognition();

    const totalMuseums = artifactsSummary.totalMuseums || 32;
    const totalArtifacts = artifactsSummary.totalArtifacts || 4585;
    speak(
      `Welcome to The Digital Museum. We feature ${totalMuseums} iconic museums and ${totalArtifacts.toLocaleString()} verified historical artifacts. Say the name of any museum to enter, or say 'list museums' or 'help'.`,
      true
    );
  }, [speak, startRecognition]);

  const toggleVoiceGuide = useCallback(() => {
    if (isVoiceActive) {
      setIsVoiceActive(false);
      isVoiceActiveRef.current = false;
      stopRecognition();
      stopSpeaking();
    } else {
      enableVoiceGuide();
    }
  }, [enableVoiceGuide, isVoiceActive, stopRecognition, stopSpeaking]);

  // Keyboard shortcuts: 'V' toggles Voice Guide, 'Escape' stops speaking
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        stopSpeaking();
      } else if ((e.key === 'v' || e.key === 'V') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        toggleVoiceGuide();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stopSpeaking, toggleVoiceGuide]);

  const registerMuseumState = useCallback(
    (state: MuseumVoiceState | null) => {
      museumStateRef.current = state;
      if (
        state &&
        isVoiceActiveRef.current &&
        state.artifacts.length > 0 &&
        announcedMuseumSlugRef.current !== state.museum.slug
      ) {
        announcedMuseumSlugRef.current = state.museum.slug;
        speak(
          `I have navigated to ${state.museum.name} in ${state.museum.city}, ${state.museum.country}. There are ${state.artifacts.length} artifacts in this collection. You can say 'how many artifacts', 'filter by paintings', 'read top artifacts', or say an artifact's name to open it.`,
          true
        );
      }
    },
    [speak]
  );

  const registerArtifactState = useCallback(
    (state: ArtifactVoiceState | null) => {
      artifactStateRef.current = state;
      if (
        state &&
        isVoiceActiveRef.current &&
        narratedArtifactIdRef.current !== state.artifact.id
      ) {
        narratedArtifactIdRef.current = state.artifact.id;
        const a = state.artifact;
        const cleanNarrative = (a.historicalStory || a.description || '').replace(/\n+/g, ' ');
        speak(
          `${a.title}. Dated ${a.date}. Origin: ${a.origin}. Current location: ${a.currentLocation}. ${cleanNarrative}`,
          true
        );
      }
    },
    [speak]
  );

  const registerOpenExit = useCallback((fn: () => void) => {
    openExitRef.current = fn;
  }, []);

  const registerDismissEntrance = useCallback((fn: () => void) => {
    dismissEntranceRef.current = fn;
  }, []);

  return (
    <VoiceContext.Provider
      value={{
        isVoiceActive,
        isListening,
        isSpeaking,
        isSupported,
        lastTranscript,
        lastResponse,
        toggleVoiceGuide,
        enableVoiceGuide,
        stopSpeaking,
        speak,
        repeatLast,
        speakHelp,
        registerMuseumState,
        registerArtifactState,
        registerOpenExit,
        registerDismissEntrance
      }}
    >
      {children}
    </VoiceContext.Provider>
  );
};

export function useVoiceGuide() {
  const ctx = useContext(VoiceContext);
  if (!ctx) {
    throw new Error('useVoiceGuide must be used inside VoiceProvider');
  }
  return ctx;
}
