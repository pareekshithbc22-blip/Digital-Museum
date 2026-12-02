import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { fetchMuseumArtifacts, getAllMuseums, sanitizeFrontendText } from '../utils/dataLoader';
import { Artifact, Museum, MuseumCategory } from '../types';
import artifactsSummary from '../data/artifactsSummary.json';
import { SPOTLIGHT_SLUGS } from '../components/FeaturedTreasuresStrip';

interface MuseumVoiceState {
  museum: Museum & { artifactCount?: number };
  artifacts: Artifact[];
  filteredArtifacts: Artifact[];
  selectedCategory: 'All' | MuseumCategory;
  setSelectedCategory: (cat: 'All' | MuseumCategory) => void;
  currentPage: number;
  totalPages: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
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

const PREFERRED_FEMALE_VOICE_NAMES = [
  'microsoft aria online (natural)',
  'microsoft jenny online (natural)',
  'google uk english female',
  'google us english',
  'samantha',
  'microsoft zira',
];

function pickPreferredFemaleVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;

  for (const target of PREFERRED_FEMALE_VOICE_NAMES) {
    const exact = voices.find((v) => v.name.toLowerCase().includes(target));
    if (exact) return exact;
  }

  const femaleEnglish = voices.find(
    (v) =>
      v.lang.toLowerCase().startsWith('en') &&
      /female|aria|jenny|victoria|karen|moira|samantha|susan|hazel|libby|sonia|natasha/i.test(v.name)
  );
  if (femaleEnglish) return femaleEnglish;

  const anyFemale = voices.find((v) =>
    /female|aria|jenny|victoria|karen|moira|samantha|susan|hazel|libby|sonia|natasha/i.test(v.name)
  );
  if (anyFemale) return anyFemale;

  return voices.find((v) => v.lang.toLowerCase().startsWith('en-us')) || voices.find((v) => v.lang.toLowerCase().startsWith('en')) || voices[0];
}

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

const FILLER_PHRASES = [
  'can you please',
  'could you please',
  'would you please',
  'tell me about',
  'navigate to',
  'take me to',
  'show me',
  'read about',
  'go to',
  'can you',
  'could you',
  'would you',
];

const FILLER_WORDS = new Set([
  'ok',
  'okay',
  'hey',
  'hi',
  'hello',
  'please',
  'open',
  'show',
  'enter',
  'visit',
  'describe',
  'explain',
  'select',
  'artifact',
  'item',
  'object',
  'museum',
  'the',
  'a',
  'an',
  'to',
  'me',
]);

function stripFillerWords(normalized: string, keepMuseumWord = false): string {
  let text = normalized;
  for (const phrase of FILLER_PHRASES) {
    text = text.replace(new RegExp(`\\b${phrase}\\b`, 'g'), ' ');
  }
  const tokens = text
    .split(/\s+/)
    .filter((w) => w && (keepMuseumWord && w === 'museum' ? true : !FILLER_WORDS.has(w)));
  return tokens.join(' ').trim();
}

function diceSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;

  const bigramsA = new Map<string, number>();
  for (let i = 0; i < a.length - 1; i++) {
    const bg = a.slice(i, i + 2);
    bigramsA.set(bg, (bigramsA.get(bg) || 0) + 1);
  }
  let hits = 0;
  for (let i = 0; i < b.length - 1; i++) {
    const bg = b.slice(i, i + 2);
    const count = bigramsA.get(bg) || 0;
    if (count > 0) {
      hits++;
      bigramsA.set(bg, count - 1);
    }
  }
  return (2 * hits) / (a.length + b.length - 2);
}

function scoreTextMatch(query: string, candidateRaw: string): number {
  const c = normalizeStr(candidateRaw);
  if (!c || !query) return 0;
  if (c === query) return 120;
  if (c.includes(query) && query.length >= 3) return 95 + Math.min(query.length, 20);
  if (query.includes(c) && c.length >= 4) return 88 + Math.min(c.length, 20);

  const qWords = query.split(' ').filter((w) => w.length >= 2);
  const cWords = c.split(' ').filter((w) => w.length >= 2);
  if (qWords.length === 0 || cWords.length === 0) return 0;

  let matchedWords = 0;
  let fuzzyBonus = 0;
  for (const qw of qWords) {
    let bestWordSim = 0;
    for (const cw of cWords) {
      if (cw === qw) {
        bestWordSim = 1;
        break;
      }
      if (cw.startsWith(qw) || qw.startsWith(cw) || (qw.length >= 4 && cw.includes(qw))) {
        bestWordSim = Math.max(bestWordSim, 0.9);
      } else {
        bestWordSim = Math.max(bestWordSim, diceSimilarity(qw, cw));
      }
    }
    if (bestWordSim >= 0.72) {
      matchedWords += bestWordSim;
      fuzzyBonus += bestWordSim * 6;
    }
  }

  const ratio = matchedWords / qWords.length;
  const fullDice = diceSimilarity(query, c);
  if (ratio >= 0.5 || fullDice >= 0.68) {
    return ratio * 65 + fuzzyBonus + fullDice * 25;
  }
  return 0;
}

function findMatchingMuseum(query: string, museums: (Museum & { artifactCount?: number })[]) {
  const cleanWithMuseum = stripFillerWords(query, true);
  const cleanBare = stripFillerWords(query, false);
  const queries = Array.from(new Set([query, cleanWithMuseum, cleanBare].filter((x) => x && x.length >= 3)));
  if (queries.length === 0) return null;

  let best: { museum: Museum & { artifactCount?: number }; score: number } | null = null;
  for (const m of museums) {
    const normCity = normalizeStr(m.city);
    const aliases = (MUSEUM_ALIASES[m.slug] || []).map(normalizeStr);
    let score = 0;

    for (const q of queries) {
      score = Math.max(score, scoreTextMatch(q, m.name));
      for (const al of aliases) {
        score = Math.max(score, scoreTextMatch(q, al) * 0.96);
      }
      if (score < 60 && q.length >= 4 && normCity.length >= 4) {
        score = Math.max(score, scoreTextMatch(q, normCity) * 0.8);
      }
    }

    if (score >= 48 && (!best || score > best.score)) {
      best = { museum: m, score };
    }
  }
  return best?.museum || null;
}

function findMatchingArtifact(query: string, artifacts: Artifact[]): Artifact | null {
  const clean = stripFillerWords(query, false);
  const queries = Array.from(new Set([clean, query].filter((x) => x && x.length >= 3)));
  if (queries.length === 0) return null;

  let best: { item: Artifact; score: number } | null = null;
  for (const a of artifacts) {
    const cleanTitle = sanitizeFrontendText(a.title);
    let score = 0;
    for (const q of queries) {
      score = Math.max(score, scoreTextMatch(q, cleanTitle));
    }
    if (score >= 48 && (!best || score > best.score)) {
      best = { item: a, score };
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
  const spotlightArtifactsRef = useRef<Artifact[]>([]);
  const selectedVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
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

  // Select soft, smooth female voice when voices load
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const updateVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      const picked = pickPreferredFemaleVoice(voices);
      if (picked) selectedVoiceRef.current = picked;
    };

    updateVoice();
    window.speechSynthesis.addEventListener?.('voiceschanged', updateVoice);
    window.speechSynthesis.onvoiceschanged = updateVoice;

    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', updateVoice);
    };
  }, []);

  // Pre-cache Pinnacle Spotlight treasures for Home page direct voice open
  useEffect(() => {
    let mounted = true;
    Promise.all(
      SPOTLIGHT_SLUGS.map(async (slug) => {
        try {
          const items = await fetchMuseumArtifacts(slug);
          return items.find((a) => a.isFlagship) || items[0] || null;
        } catch {
          return null;
        }
      })
    ).then((res) => {
      if (mounted) {
        spotlightArtifactsRef.current = res.filter((x): x is Artifact => Boolean(x));
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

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

    if (!selectedVoiceRef.current) {
      selectedVoiceRef.current = pickPreferredFemaleVoice(window.speechSynthesis.getVoices());
    }

    const utter = new SpeechSynthesisUtterance(text);
    if (selectedVoiceRef.current) {
      utter.voice = selectedVoiceRef.current;
    }
    utter.rate = 0.95;
    utter.pitch = 1.08;
    utter.lang = selectedVoiceRef.current?.lang || 'en-US';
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
      'Voice commands available: Say open followed by any museum name, or list museums. Inside a museum, say how many artifacts, filter by paintings, sculptures, manuscripts, coins, or textiles, next page, previous page, read top artifacts, or open an artifact title. On an artifact page, say explain this, read story, quiet, repeat, go back, main dashboard, or exit museum.',
      true
    );
  }, [speak]);

  const handleCommand = useCallback(
    (rawSpeech: string) => {
      const cmd = normalizeStr(rawSpeech);
      if (!cmd) return;
      setLastTranscript(rawSpeech);

      // 1. Playback control
      if (/\b(stop reading|stop speaking|be quiet|quiet|silence|mute voice|shut up)\b/.test(cmd) || cmd === 'stop') {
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

      // 2. Exit / Home / Dashboard navigation
      if (/\b(exit museum|close museum|leave museum|goodbye)\b/.test(cmd)) {
        openExitRef.current?.();
        speak('Thank you for visiting The Digital Museum. Come again soon!', true);
        return;
      }
      if (/\b(go home|home page|main dashboard|dashboard|all museums|museum directory|main page)\b/.test(cmd)) {
        announcedMuseumSlugRef.current = null;
        narratedArtifactIdRef.current = null;
        navigate('/');
        speak('Returned to The Digital Museum main dashboard with 32 iconic museums.', true);
        return;
      }

      const mState = museumStateRef.current;

      // 3. Pagination & Explain This / Read Story context commands
      if (location.pathname.startsWith('/museum/') && mState) {
        if (/\b(next page|page forward|forward)\b/.test(cmd)) {
          if (mState.currentPage < mState.totalPages) {
            const nextPg = mState.currentPage + 1;
            mState.setCurrentPage(nextPg);
            window.scrollTo({ top: 380, behavior: 'smooth' });
            speak(`Moved to page ${nextPg} of ${mState.totalPages} in ${mState.museum.name}.`, true);
          } else {
            speak(`You are already on the final page, page ${mState.totalPages}.`, true);
          }
          return;
        }
        if (/\b(previous page|prev page|page back)\b/.test(cmd)) {
          if (mState.currentPage > 1) {
            const prevPg = mState.currentPage - 1;
            mState.setCurrentPage(prevPg);
            window.scrollTo({ top: 380, behavior: 'smooth' });
            speak(`Returned to page ${prevPg} of ${mState.totalPages} in ${mState.museum.name}.`, true);
          } else {
            announcedMuseumSlugRef.current = null;
            navigate('/');
            speak('Returned to the Museum Directory.', true);
          }
          return;
        }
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

      if (/\b(explain this|read story|describe this|tell me about this|narrate this)\b/.test(cmd)) {
        if (location.pathname.startsWith('/artifact/') && artifactStateRef.current) {
          const a = artifactStateRef.current.artifact;
          const cleanNarrative = sanitizeFrontendText((a.historicalStory || a.description || '').replace(/\n+/g, ' '));
          speak(
            `${sanitizeFrontendText(a.title)}. Dated ${sanitizeFrontendText(a.date)}. Origin: ${sanitizeFrontendText(a.origin)}. Current location: ${sanitizeFrontendText(a.currentLocation)}. ${cleanNarrative}`,
            true
          );
          return;
        }
        if (location.pathname.startsWith('/museum/') && mState) {
          const topList = (mState.filteredArtifacts.length ? mState.filteredArtifacts : mState.artifacts)
            .slice(0, 3)
            .map((a) => sanitizeFrontendText(a.title))
            .join(', ');
          speak(
            `${mState.museum.name} in ${mState.museum.city}, ${mState.museum.country}. ${mState.museum.shortDesc} Currently holding ${mState.artifacts.length} verified artifacts, featuring ${topList}.`,
            true
          );
          return;
        }
        const totalMuseums = artifactsSummary.totalMuseums || 32;
        const totalArtifacts = artifactsSummary.totalArtifacts || 4585;
        speak(
          `You are on the Digital Museum main dashboard, showcasing ${totalMuseums} iconic institutions and ${totalArtifacts.toLocaleString()} pre-1920 works. Say open followed by any museum or spotlight treasure.`,
          true
        );
        return;
      }

      // 4. List museums
      const allMuseums = getAllMuseums();
      if (/\b(list museums|which museums|available museums|what museums)\b/.test(cmd)) {
        const sampleNames = allMuseums
          .slice(0, 10)
          .map((m) => `${m.name} in ${m.city}`)
          .join(', ');
        speak(
          `There are ${allMuseums.length} world historical museums, including ${sampleNames}, and ${allMuseums.length - 10} more. Say open followed by any museum name to enter.`,
          true
        );
        return;
      }

      // 5. Museum page context commands
      if (location.pathname.startsWith('/museum/') && mState) {
        if (/\b(how many artifacts|how many items|how many objects|artifact count|total artifacts|how many)\b/.test(cmd)) {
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

        const filterMatch = cmd.match(/\b(?:filter by|show only|show|category|filter)\s+(.+)$/);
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

        if (/\b(read artifacts|read top artifacts|list artifacts|what artifacts|read items)\b/.test(cmd)) {
          const list = (mState.filteredArtifacts.length > 0 ? mState.filteredArtifacts : mState.artifacts).slice(0, 5);
          if (list.length === 0) {
            speak('No artifacts match the active filter. Say filter by all to reset.', true);
            return;
          }
          const summary = list
            .map((a, i) => `${i + 1}: ${sanitizeFrontendText(a.title)}, dated ${sanitizeFrontendText(a.date)}`)
            .join('. ');
          speak(`Reading the top ${list.length} artifacts: ${summary}. Say open followed by an artifact title to examine it.`, true);
          return;
        }

        // Open an artifact by fuzzy name across current museum's FULL JSON (preferring filtered first)
        const pool = mState.filteredArtifacts.length > 0
          ? [...mState.filteredArtifacts, ...mState.artifacts.filter((a) => !mState.filteredArtifacts.includes(a))]
          : mState.artifacts;
        const matchedArt = findMatchingArtifact(cmd, pool);
        if (matchedArt) {
          narratedArtifactIdRef.current = null;
          navigate(`/artifact/${matchedArt.id}`);
          return;
        }
      }

      // 6. Navigate to any of the 32 museums globally
      const matchedMuseum = findMatchingMuseum(cmd, allMuseums);
      if (matchedMuseum) {
        dismissEntranceRef.current?.();
        announcedMuseumSlugRef.current = null;
        navigate(`/museum/${matchedMuseum.slug}`);
        return;
      }

      // 7. Match Pinnacle World Treasures on Home page (or globally if Spotlight is loaded)
      if (spotlightArtifactsRef.current.length > 0) {
        const matchedSpotlight = findMatchingArtifact(cmd, spotlightArtifactsRef.current);
        if (matchedSpotlight) {
          dismissEntranceRef.current?.();
          narratedArtifactIdRef.current = null;
          navigate(`/artifact/${matchedSpotlight.id}`);
          return;
        }
      }

      speak(`I heard "${rawSpeech}", but could not match a museum, artifact, or command. Say help for options.`, true);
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
          `Welcome to ${state.museum.name} in ${state.museum.city}, ${state.museum.country}. There are ${state.artifacts.length} artifacts in this collection. Say 'how many artifacts', 'filter by paintings', 'next page', 'read top artifacts', or say any artifact title to examine it.`,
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
        const cleanNarrative = sanitizeFrontendText((a.historicalStory || a.description || '').replace(/\n+/g, ' '));
        speak(
          `${sanitizeFrontendText(a.title)}. Dated ${sanitizeFrontendText(a.date)}. Origin: ${sanitizeFrontendText(a.origin)}. Current location: ${sanitizeFrontendText(a.currentLocation)}. ${cleanNarrative}`,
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
