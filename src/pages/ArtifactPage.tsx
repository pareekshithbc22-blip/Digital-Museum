import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchArtifactById, fetchMuseumArtifacts, sanitizeFrontendText } from '../utils/dataLoader';
import { Artifact, Museum } from '../types';
import { ArtifactCard } from '../components/ArtifactCard';
import { 
  ArrowLeft, 
  Calendar, 
  MapPin, 
  Compass, 
  ExternalLink, 
  Crown, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Layers, 
  Sparkles,
  BookOpen
} from 'lucide-react';
import { motion } from 'framer-motion';

export const ArtifactPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [artifact, setArtifact] = useState<Artifact | null>(null);
  const [museum, setMuseum] = useState<Museum | null>(null);
  const [relatedArtifacts, setRelatedArtifacts] = useState<Artifact[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Zoom & Image state
  const [zoomLevel, setZoomLevel] = useState(1);
  const [imgError, setImgError] = useState(false);

  const fallbackImage = 'https://upload.wikimedia.org/wikipedia/commons/8/87/Shiva_Nataraja_Chola_11th_century_Chennai_Museum.jpg';

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    setZoomLevel(1);
    setImgError(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    fetchArtifactById(id).then(res => {
      if (res) {
        setArtifact(res.artifact);
        setMuseum(res.museum);

        // Fetch related artifacts from same museum
        fetchMuseumArtifacts(res.museum.slug).then(items => {
          const others = items.filter(a => a.id !== id).slice(0, 4);
          setRelatedArtifacts(others);
        });
      }
      setIsLoading(false);
    }).catch(err => {
      console.error(err);
      setIsLoading(false);
    });
  }, [id]);

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.35, 2.8));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.35, 1));
  const handleZoomReset = () => setZoomLevel(1);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-full border-2 border-gold/20 border-t-gold animate-spin mb-4" />
        <p className="text-ivory-dim text-sm tracking-wider uppercase">
          Curating artifact details...
        </p>
      </div>
    );
  }

  if (!artifact || !museum) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h2 className="font-serif text-3xl text-ivory font-bold mb-4">
          Artifact Record Not Found
        </h2>
        <p className="text-ivory-dim mb-8">
          The requested artifact could not be located in our archives.
        </p>
        <Link
          to="/"
          className="px-6 py-3 rounded-full bg-gold text-obsidian-950 font-bold text-xs uppercase tracking-widest hover:bg-gold-light"
        >
          ← Return to Museum Directory
        </Link>
      </div>
    );
  }

  const cleanTitle = sanitizeFrontendText(artifact.title);
  const cleanDesc = sanitizeFrontendText(artifact.description);
  const cleanDate = sanitizeFrontendText(artifact.date);
  const cleanOrigin = sanitizeFrontendText(artifact.origin);
  const cleanDiscovery = sanitizeFrontendText(artifact.discovery);
  const cleanMaterials = sanitizeFrontendText(artifact.materialsDimensions);

  return (
    <div className="min-h-screen text-ivory pb-28">
      {/* 1. Header Bar: Non-Sticky Natural Scrolling Back Bar (Never overlaps story text) */}
      <div className="border-b border-gold/15 bg-obsidian-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link
            to={`/museum/${museum.slug}`}
            className="inline-flex items-center space-x-2 text-xs font-semibold text-gold hover:text-gold-light uppercase tracking-widest transition-colors py-1.5 px-3.5 rounded-lg hover:bg-gold/10"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>← Back to {museum.name}</span>
          </Link>

          <div className="flex items-center space-x-3 text-xs text-ivory-dim">
            <span className="hidden sm:inline">{museum.city}, {museum.country}</span>
            <span className="hidden sm:inline">•</span>
            <span className="text-gold font-medium">{artifact.category}</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        
        {/* Top Grid: Prominent Wide High-Res Image (col-span-7) + Curatorial Specifications (col-span-5) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* LEFT: Grand Prominent Wide High-Res Artifact Photo Container */}
          <div className="lg:col-span-7 flex flex-col space-y-4">
            <div className="relative rounded-3xl bg-[#12151C]/90 border border-gold/30 shadow-gold-glow overflow-hidden aspect-[4/3] sm:aspect-[16/12] flex items-center justify-center backdrop-blur-md">
              {/* Delicate Architectural Gold Corner-Frame Borders */}
              <div className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-gold/45 z-20 pointer-events-none" />
              <div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-gold/45 z-20 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-gold/45 z-20 pointer-events-none" />
              <div className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-gold/45 z-20 pointer-events-none" />

              {/* Image Container with Dynamic Transform Zoom */}
              <div 
                className={`w-full h-full flex items-center justify-center overflow-hidden cursor-${zoomLevel > 1 ? 'grab' : 'zoom-in'}`}
                onClick={() => {
                  if (zoomLevel === 1) handleZoomIn();
                }}
              >
                <motion.img
                  animate={{ scale: zoomLevel }}
                  transition={{ duration: 0.3 }}
                  src={imgError ? fallbackImage : artifact.imageUrl}
                  alt={cleanTitle}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-contain p-4 select-none filter contrast-105"
                />
              </div>

              {/* Masterpiece Ribbon */}
              {artifact.isFlagship && (
                <div className="absolute top-4 left-4 flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full bg-gold/90 text-obsidian-950 text-xs font-bold tracking-widest uppercase shadow-md backdrop-blur-sm z-20">
                  <Crown className="w-3.5 h-3.5" />
                  <span>Flagship Treasure</span>
                </div>
              )}

              {/* Zoom Controls Bar */}
              <div className="absolute bottom-4 right-4 flex items-center space-x-2 bg-obsidian-950/85 backdrop-blur-md p-1.5 rounded-xl border border-gold/30 shadow-lg z-20">
                <button
                  onClick={handleZoomIn}
                  title="Zoom In"
                  className="p-1.5 rounded-lg text-ivory hover:text-gold hover:bg-gold/10 transition-colors cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={handleZoomOut}
                  title="Zoom Out"
                  className="p-1.5 rounded-lg text-ivory hover:text-gold hover:bg-gold/10 transition-colors cursor-pointer"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  onClick={handleZoomReset}
                  title="Reset Zoom"
                  className="p-1.5 rounded-lg text-ivory hover:text-gold hover:bg-gold/10 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <span className="text-[10px] text-gold font-mono px-1.5 border-l border-gold/20">
                  {Math.round(zoomLevel * 100)}%
                </span>
              </div>
            </div>

            {/* Photo Provenance Note */}
            <div className="flex items-center justify-between text-[11px] text-ivory-dim px-2">
              <span>Verified High-Resolution Cultural Heritage Imagery</span>
              <span className="text-gold/80">Click image to magnify / zoom</span>
            </div>
          </div>

          {/* RIGHT: Curatorial Specifications & Accession Metadata */}
          <div className="lg:col-span-5 flex flex-col space-y-6">
            
            {/* Category & Era Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-gold/15 text-gold-light border border-gold/40">
                {artifact.category}
              </span>
              <span className="px-3.5 py-1 rounded-full text-xs font-medium uppercase tracking-wider bg-obsidian-900/90 text-ivory-muted border border-gold/20">
                {artifact.era}
              </span>
            </div>

            {/* Clean Artifact Title */}
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-ivory leading-tight drop-shadow-sm">
              {cleanTitle}
            </h1>

            {/* Curatorial Tagline */}
            <p className="text-ivory-muted text-base sm:text-lg leading-relaxed font-light">
              {cleanDesc}
            </p>

            {/* Structured Specifications Grid */}
            <div className="bg-[#12151C]/90 border border-gold/25 rounded-2xl p-6 shadow-obsidian-card backdrop-blur-xl space-y-4">
              <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-gold pb-2 border-b border-gold/15">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Curatorial Specifications</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                
                {/* 1. DATE / PERIOD */}
                <div className="p-3 rounded-xl bg-obsidian-950/80 border border-gold/30">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-gold block mb-1">
                    DATE / PERIOD
                  </span>
                  <div className="flex items-center space-x-2 text-sm font-semibold text-ivory">
                    <Calendar className="w-4 h-4 text-gold shrink-0" />
                    <span>{cleanDate}</span>
                  </div>
                </div>

                {/* 2. ORIGIN */}
                <div className="p-3 rounded-xl bg-obsidian-950/80 border border-gold/20">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-gold block mb-1">
                    ORIGIN
                  </span>
                  <div className="flex items-center space-x-2 text-sm font-medium text-ivory">
                    <MapPin className="w-4 h-4 text-gold shrink-0" />
                    <span className="truncate">{cleanOrigin}</span>
                  </div>
                </div>

                {/* 3. DISCOVERY / PROVENANCE */}
                <div className="p-3 rounded-xl bg-obsidian-950/80 border border-gold/20 sm:col-span-2">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-gold block mb-1">
                    DISCOVERY / PROVENANCE
                  </span>
                  <div className="flex items-start space-x-2 text-xs text-ivory-muted">
                    <Compass className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                    <span className="leading-relaxed">
                      {cleanDiscovery || `Accessioned into the permanent custody of ${museum.name}`}
                    </span>
                  </div>
                </div>

                {/* 4. CURRENT LOCATION */}
                <div className="p-3 rounded-xl bg-obsidian-950/80 border border-gold/20 sm:col-span-2">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-gold block mb-1">
                    CURRENT LOCATION
                  </span>
                  <div className="flex items-center space-x-2 text-xs text-ivory font-medium">
                    <Layers className="w-4 h-4 text-gold shrink-0" />
                    <span>{artifact.currentLocation}</span>
                  </div>
                </div>

                {/* 5. MATERIALS / DIMENSIONS */}
                <div className="p-3 rounded-xl bg-obsidian-950/80 border border-gold/20 sm:col-span-2">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-gold block mb-1">
                    MATERIALS / DIMENSIONS
                  </span>
                  <div className="text-xs text-ivory-muted leading-relaxed">
                    {cleanMaterials}
                  </div>
                </div>

              </div>
            </div>

            {/* Read more on Wikipedia Button */}
            <div>
              <a
                href={artifact.wikipediaUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center space-x-2.5 px-6 py-3 rounded-full bg-gradient-to-r from-gold-deep via-gold to-gold-warm text-obsidian-950 font-bold text-xs uppercase tracking-widest shadow-gold-glow hover:shadow-gold-glow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <span>Read more on Wikipedia</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

          </div>

        </div>

        {/* FULL-WIDTH HISTORICAL NARRATIVE & PROVENANCE CONTAINER (Spanning Left to Right Edge) */}
        <div className="mt-14 pt-10 border-t border-gold/25">
          <div className="flex items-center space-x-3 text-sm font-bold uppercase tracking-widest text-gold mb-6 pb-3 border-b border-gold/15">
            <BookOpen className="w-5 h-5 text-gold" />
            <span>Historical Narrative & Provenance</span>
          </div>

          <div className="prose prose-invert max-w-none text-ivory-muted text-base sm:text-lg leading-relaxed space-y-6 bg-[#12151C]/75 p-8 sm:p-12 rounded-3xl border border-gold/25 shadow-obsidian-card backdrop-blur-xl">
            {artifact.historicalStory.split('\n\n').map((paragraph, pIdx) => {
              const cleanP = sanitizeFrontendText(paragraph);
              return (
                <p
                  key={pIdx}
                  className={pIdx === 0 ? "first-letter:font-serif first-letter:text-5xl first-letter:font-bold first-letter:text-gold first-letter:float-left first-letter:mr-3.5 first-letter:pr-1" : ""}
                >
                  {cleanP}
                </p>
              );
            })}
          </div>
        </div>

        {/* RELATED ARTIFACTS FROM SAME MUSEUM */}
        {relatedArtifacts.length > 0 && (
          <div className="mt-20 pt-12 border-t border-gold/20">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-xs font-semibold text-gold uppercase tracking-widest block mb-1">
                  More From {museum.name}
                </span>
                <h3 className="font-serif text-2xl font-bold text-ivory">
                  Explore Complementary Treasures
                </h3>
              </div>
              <Link
                to={`/museum/${museum.slug}`}
                className="text-xs font-semibold text-gold hover:text-gold-light uppercase tracking-wider"
              >
                View All {museum.name} Artifacts →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedArtifacts.map(rel => (
                <ArtifactCard key={rel.id} artifact={rel} />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
