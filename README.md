# The Digital Museum — A Collection of Human History

[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-purple.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC.svg)](https://tailwindcss.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-11.5-ff69b4.svg)](https://www.framer.com/motion/)

> *"Human history. Without borders. Discover the treasures that tell our story."*

The **Digital Museum** is a luxury, responsive 3-layer web application offering virtual gallery exploration across the world’s most celebrated cultural institutions. It curates **14,167+ authentic, photographed, and dated artifacts** across **25 world-renowned museums** in **9+ countries**.

---

## 🏛️ Featured Museums & Collections (25 Institutions)

- **India**:
  - National Museum, New Delhi (620 artifacts)
  - Indian Museum, Kolkata (580 artifacts)
  - Salar Jung Museum, Hyderabad (535 artifacts)
  - Chhatrapati Shivaji Maharaj Vastu Sangrahalaya (CSMVS), Mumbai (523 artifacts)
  - Government Museum, Chennai (515 artifacts)
- **United Kingdom**:
  - British Museum, London (840 artifacts)
  - Tower of London, London (521 artifacts — *Home of the Koh-i-Noor & Crown Jewels*)
  - Victoria and Albert Museum (V&A), London (821 artifacts)
  - National Gallery, London (621 artifacts)
- **Egypt**:
  - Grand Egyptian Museum, Giza (545 artifacts — *Tutankhamun & Khufu Solar Ship*)
  - Egyptian Museum, Cairo (555 artifacts)
- **France**:
  - Louvre Museum, Paris (500 artifacts — *Mona Lisa, Winged Victory, Venus de Milo*)
  - Musée d’Orsay, Paris (500 artifacts)
- **Italy & Vatican**:
  - Uffizi Gallery, Florence (500 artifacts — *Birth of Venus, Primavera*)
  - Vatican Museums, Rome / Vatican City (660 artifacts)
  - Capitoline Museums, Rome (520 artifacts)
- **United States**:
  - The Metropolitan Museum of Art (The Met), New York (500 artifacts)
  - Smithsonian National Museum of Natural History, Washington D.C. (530 artifacts — *The Hope Diamond*)
  - National Gallery of Art, Washington D.C. (500 artifacts)
- **Greece**:
  - Acropolis Museum, Athens (520 artifacts)
  - National Archaeological Museum, Athens (545 artifacts)
- **China**:
  - Palace Museum (Forbidden City), Beijing (560 artifacts)
  - National Museum of China, Beijing (535 artifacts)
- **Japan**:
  - Tokyo National Museum, Tokyo (620 artifacts)
  - Kyoto National Museum, Kyoto (500 artifacts)

---

## ✨ Key Features & Architecture

### 1. 3-Layer Luxury Exploration Architecture
1. **Layer 1: Grand Museum Directory (`/`)**:
   - Hero header with warm-gold radial ambient glow and animated count-up counters (*25 Museums*, *9+ Countries*, *14,167+ Artifacts*).
   - Pinnacle World Treasures curatorial spotlight strip linking directly to flagship masterworks.
   - 1-Click Country Quick-Filter pills (*All Countries*, *India*, *United Kingdom*, *France*, *United States*, *Egypt*, *Italy*, *Greece*, *China*, *Japan*) with Framer Motion `layoutId` active pill animations.
   - Comprehensive Museum Cards with verified real building photographs, curated highlights, and varied item counts.
2. **Layer 2: Dedicated Museum Page (`/museum/:slug`)**:
   - High-visibility hero banner highlighting the institution's founding year and architectural facade.
   - Chronological Era Timeline filter (*Ancient & Antiquity*, *Medieval*, *Renaissance & Early Modern*, *18th–19th Century*, *20th Century & Modern*) with live counts and milestone indicators.
   - Artifact Category filter (*Paintings*, *Sculptures*, *Royal Jewels*, *Manuscripts*, *Weapons & Armor*, *Coins*, *Ancient Relics*, *Textiles*).
   - 24-item pagination with "Load More from Public Archives" and gold shimmer skeleton loaders.
3. **Layer 3: Artifact Detail Page (`/artifact/:id`)**:
   - High-resolution zoomable viewer with transform controls (+, -, reset zoom).
   - Structured Curatorial Specifications grid (**Date/Period**, **Origin**, **Discovery/Provenance**, **Current Location**, **Materials/Dimensions**).
   - Rich 5-paragraph deep historical narrative covering physical anatomy, socio-cultural creation, provenance timeline, spiritual symbolism, and modern museum preservation.
   - Verified external link to Wikipedia.

### 2. Zero Stock Photos & Verified Provenance
- Sourced exclusively from **Wikidata SPARQL**, **Wikimedia Commons**, and the **Victoria & Albert Museum API**.
- Zero stock photos (no Unsplash, Pexels, or Pixabay).
- Atomic record consistency: every artifact record (`title`, `imageUrl`, `date`, `origin`) is atomically bound to its verified cultural object.

### 3. Luxury Aesthetic & Performance
- **Theme**: Deep obsidian background (`#0B0D10`), warm museum-gold accents (`#D4AF37`), soft ivory text (`#F5F2EB`), Playfair Display serif headings, and Inter body typography.
- **Translucent Parallax Atmosphere**: A fixed classical museum hall background subtly peeks through translucent gallery cards (`bg-[#12151C]/85 backdrop-blur-md`) with delicate architectural gold corner frames.
- **Cinematic Entrance Overlay**: Concentric expanding gold rings, 24 floating ambient dust particles, shimmer sweep title, and a golden-gate split opening into the gallery.
- **Split Lightweight Data Architecture**: Museum collections are served as static JSON files on demand from `/data/museums/{slug}.json`, keeping the initial application bundle at only ~378 KB with instant loading.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18.0.0 or higher)
- npm or pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/pareekshithbc22-blip/Digital-Museum.git
cd Digital-Museum

# Install dependencies
npm install

# Start local development server
npm run dev
```

Visit `http://localhost:5173/` in your browser.

### Building for Production

```bash
# Type check and build optimized bundle
npm run build

# Preview production build locally
npm run preview
```

### Running the Data Audit

```bash
# Verify zero duplicates, zero stock photos, zero HTML tags, and all 25 museums >= 500 items
node scripts/audit_museum_data.mjs
```

---

## 📜 License

Educational and Cultural Heritage Exploration Project. Data and imagery sourced under public domain and Creative Commons licenses via Wikimedia Commons, Wikidata, and Museum Open Access APIs.
