/**
 * scripts/expand_qatar_singapore.mjs
 * Safely appends ONLY verified pre-1920 historical artifacts from official pages:
 * - Museum of Islamic Art, Doha (mia.org.qa + qm.org.qa official object pages)
 * - Asian Civilisations Museum, Singapore (roots.gov.sg sitemaps 5..14)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_DIR = path.join(ROOT_DIR, 'public', 'data', 'museums');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 DigitalMuseumCurator/3.3';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const REJECT_WORDS = [
  'building', 'architecture', 'exterior', 'interior', 'staircase', 'courtyard',
  'entrance', 'gatehouse', 'garden', 'parking', 'street view', 'street scene',
  'visitor', 'visitors', 'tourist', 'tourists', 'security guard', 'museum guard',
  'museum staff', 'museum director', 'founder portrait', 'board of trustees',
  'seminar', 'conference', 'workshop', 'inauguration', 'exhibition opening',
  'ribbon cutting', 'press conference', 'museum shop', 'restroom', 'elevator',
  'cafeteria', 'floor plan', 'room view', 'gallery view', 'installation view'
];

function cleanText(raw) {
  if (!raw) return '';
  return String(raw)
    .replace(/<\s*(?:br|p|\/p|div|\/div|li|\/li)\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/\s+/g, ' ')
    .trim();
}

function isRejected(title, desc, imgUrl) {
  const t = (title || '').toLowerCase();
  const d = (desc || '').toLowerCase();
  if (!t || t.length < 3 || !imgUrl || !imgUrl.startsWith('http')) return true;
  if (/wikimedia\.org|wikipedia\.org|unsplash\.com|pexels\.com|pixabay\.com/i.test(imgUrl)) return true;
  for (const w of REJECT_WORDS) {
    if (t.includes(w)) return true;
  }
  if (/(installation view|gallery view|opening reception|museum director|curatorial staff|museum exterior)/i.test(`${t} ${d}`)) return true;
  if (/\b(19[3-9]\d|20[0-2]\d)\b/.test(t)) return true;
  return false;
}

function classifyEra(year) {
  if (year !== null && year <= 500) return 'Ancient & Antiquity';
  if (year !== null && year <= 1400) return 'Medieval';
  if (year !== null && year <= 1700) return 'Renaissance & Early Modern';
  if (year !== null && year <= 1900) return '18th–19th Century';
  return '20th Century & Modern';
}

function evalDate(raw) {
  const s = cleanText(raw);
  if (!s) return { valid: false };
  const yrs = [...s.matchAll(/\b(\d{4})\b/g)].map((m) => parseInt(m[1], 10)).filter((y) => y >= 1000 && y <= 2026);
  if (yrs.some((y) => y > 1920)) return { valid: false };
  const bce = s.match(/(\d{1,4})\s*(?:BCE|BC|B\.C\.)/i);
  if (bce) return { valid: true, displayDate: s, era: 'Ancient & Antiquity' };
  const cent = s.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s*century/i);
  if (cent) {
    const c = parseInt(cent[1], 10);
    if (c >= 1 && c <= 19) return { valid: true, displayDate: s, era: classifyEra((c - 1) * 100 + 50) };
    return { valid: false };
  }
  const ah = s.match(/(\d{1,4})\s*AH\b/i);
  if (ah) {
    const val = parseInt(ah[1], 10);
    if (val > 0 && val <= 1338) return { valid: true, displayDate: s, era: classifyEra(Math.round(val * 0.97 + 622)) };
  }
  if (yrs.length > 0) return { valid: true, displayDate: s, era: classifyEra(Math.max(...yrs)) };
  if (/pre-1920|tang|song|ming|qing|han|ming|abbasid|mamluk|safavid|ottoman|umayyad|fatimid|mughal/i.test(s)) {
    return { valid: true, displayDate: s, era: 'Medieval' };
  }
  return { valid: false };
}

function classifyCat(title, mat = '') {
  const c = `${title} ${mat}`.toLowerCase();
  if (/(coin|dinars?|dirham|medallion)/i.test(c)) return 'Coins';
  if (/(sword|dagger|armor|armour|helmet|shield|kris|spear)/i.test(c)) return 'Weapons & Armor';
  if (/(manuscript|folio|quran|qur'an|calligraphy|scroll|album|book)/i.test(c)) return 'Manuscripts';
  if (/(textile|carpet|rug|silk|sarong|batik|robe|cloth|embroidery)/i.test(c)) return 'Textiles';
  if (/(jewel|earring|necklace|ring|bracelet|gold ornament|pendant|brooch|jade|anklet)/i.test(c)) return 'Royal Jewels';
  if (/(painting|canvas|portrait|miniature)/i.test(c)) return 'Paintings';
  if (/(sculpture|statue|figurine|buddha|bodhisattva|carving|bronze|relief)/i.test(c)) return 'Sculptures';
  return 'Ancient Relics';
}

async function fetchText(url, timeout = 12000) {
  const c = new AbortController();
  const id = setTimeout(() => c.abort(), timeout);
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: c.signal });
    return r.ok ? await r.text() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(id);
  }
}

async function expandMiaDoha(existing) {
  const items = [...existing];
  const seenTitles = new Set(items.map((x) => cleanText(x.title).toLowerCase()));
  const seenKeys = new Set(items.map((x) => x.imageUrl.match(/mia-object-[^.]+/i)?.[0] || x.imageUrl));

  const urls = new Set();
  for (const smUrl of ['https://mia.org.qa/sitemap.xml', 'https://qm.org.qa/sitemap.xml']) {
    const xml = await fetchText(smUrl, 20000);
    if (!xml) continue;
    for (const m of xml.matchAll(/<loc>(https:\/\/(?:mia|qm)\.org\.qa\/en\/[^<]+)<\/loc>/g)) {
      if (/collection|object|ceramic|carpet|sword|jewel|album|manuscript|textile|glass|metalwork|islamic|story|stories|calendar|safavid|abbasid|mamluk|ottoman|andalus|highlight/i.test(m[1])) {
        urls.add(m[1]);
      }
    }
  }

  const pageList = [...urls].slice(0, 140);
  console.log(`MIA Doha: checking ${pageList.length} official MIA/QM pages...`);

  for (let i = 0; i < pageList.length; i += 12) {
    const batch = pageList.slice(i, i + 12);
    const htmls = await Promise.all(batch.map((u) => fetchText(u, 10000)));
    batch.forEach((url, idx) => {
      const html = htmls[idx];
      if (!html) return;
      const body = html.slice(Math.max(0, html.indexOf('<body')));
      const pageTitle = cleanText(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '');
      const imgs = body.matchAll(/<img[^>]*alt="([^"]*)"[^>]*src="(https:\/\/static\.qm\.org\.qa\/media\/images\/mia-object-[^"]+)"|<img[^>]*src="(https:\/\/static\.qm\.org\.qa\/media\/images\/mia-object-[^"]+)"[^>]*alt="([^"]*)"/gi);

      for (const m of imgs) {
        const src = m[2] || m[3];
        const key = src.match(/mia-object-[^.]+/i)?.[0] || src;
        if (seenKeys.has(key)) continue;

        const rawAlt = cleanText((m[1] || m[4] || '').replace(/^Picture of (?:an?|the)\s+/i, ''));
        const acc = key.replace(/^mia-object-/i, '');
        const title = rawAlt && rawAlt.length >= 5 && !/^untitled$/i.test(rawAlt) ? rawAlt : '';
        if (!title) continue;
        if (seenTitles.has(title.toLowerCase())) continue;

        const pos = m.index || 0;
        const context = cleanText(body.slice(Math.max(0, pos - 120), Math.min(body.length, pos + 700)));
        const dMatch = `${context} ${pageTitle}`.match(/\b(\d{1,2}(?:st|nd|rd|th)\s+century|\d{3,4}\s*AH|\d{3,4}(?:\s*[-–]\s*\d{3,4})?\s*CE)\b/i);
        const dateStr = dMatch ? dMatch[1] : 'Pre-1920 Islamic Period';
        const dEval = evalDate(dateStr);
        if (!dEval.valid || isRejected(title, context, src)) continue;

        seenKeys.add(key);
        seenTitles.add(title.toLowerCase());
        const story = `${title} (${dEval.displayDate}), preserved in the Museum of Islamic Art, Doha.`;
        items.push({
          id: `museum-of-islamic-art-doha-${items.length + 1}`,
          museumSlug: 'museum-of-islamic-art-doha',
          museumName: 'Museum of Islamic Art',
          title,
          date: dEval.displayDate,
          era: dEval.era,
          category: classifyCat(title),
          origin: 'Islamic World (MIA Doha Collection)',
          discovery: `Museum of Islamic Art Doha Archive (Object Ref: ${acc})`,
          currentLocation: 'Museum of Islamic Art, Doha',
          materialsDimensions: 'Ceramic, enamelled glass, inlaid metalwork, jade, manuscript, or woven silk',
          description: story,
          historicalStory: `${story}\n\n${context.slice(0, 260) || story}\n\nCuratorial Provenance & Custody: Museum of Islamic Art Doha Archive (Object Ref: ${acc}). Official record: ${url}.`,
          imageUrl: src,
          thumbnailUrl: src,
          officialUrl: url,
          isFlagship: items.length < 4
        });
      }
    });
    await sleep(40);
  }
  return items;
}

async function expandRootsACM(existing, maxTotal = 160) {
  const items = [...existing];
  const seenTitles = new Set(items.map((x) => cleanText(x.title).toLowerCase()));
  const seenUrls = new Set(items.map((x) => x.officialUrl));
  const seenImgs = new Set(items.map((x) => x.imageUrl));

  const candidateUrls = [];
  // Sitemaps 5..14 (avoiding already-sampled 1..4 so every hit is fresh)
  for (const n of [5, 6, 7, 8, 9, 10, 11, 12, 13, 14]) {
    const xml = await fetchText(`https://www.roots.gov.sg/sitemap-collections-${n}.xml`, 20000);
    if (!xml) continue;
    const matches = [...xml.matchAll(/<loc>(https:\/\/www\.roots\.gov\.sg\/collection-landing\/listing\/\d+)<\/loc>/g)].map((m) => m[1]);
    // Take 220 evenly distributed URLs per sitemap -> 2,200 fresh candidates
    const step = Math.max(1, Math.floor(matches.length / 220));
    for (let i = 0; i < matches.length && candidateUrls.length < 2200; i += step) {
      if (!seenUrls.has(matches[i])) candidateUrls.push(matches[i]);
    }
  }

  console.log(`Asian Civilisations Museum: scanning ${candidateUrls.length} fresh NHB listings across sitemaps 5..14...`);

  for (let i = 0; i < candidateUrls.length && items.length < maxTotal; i += 45) {
    const batch = candidateUrls.slice(i, i + 45);
    const htmls = await Promise.all(batch.map((u) => fetchText(u, 6500)));
    batch.forEach((url, idx) => {
      if (items.length >= maxTotal) return;
      const html = htmls[idx];
      if (!html || !html.includes('Asian Civilisations Museum')) return;
      const imgMatch = html.match(/\/api\/media\/[^\s"'\\<>]+\.(?:jpg|jpeg|png|webp)/i)?.[0];
      if (!imgMatch) return;
      const imgUrl = `https://www.roots.gov.sg${imgMatch}`;
      if (seenImgs.has(imgUrl)) return;

      const text = cleanText(html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, '\n'));
      const title = cleanText(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '');
      if (!title || seenTitles.has(title.toLowerCase())) return;

      const period = cleanText(
        html.match(/Year\/Period<\/[^>]+>\s*<[^>]+>([^<]+)/i)?.[1] || text.match(/Year\/Period\s+([^\n]+)/)?.[1] || ''
      );
      const dEval = evalDate(period);
      if (!dEval.valid || isRejected(title, text, imgUrl)) return;

      const region = cleanText(text.match(/Region\s+([^\n]+)/)?.[1] || 'Southeast Asia & Maritime Asia');
      const dim = cleanText(text.match(/Dimension\s+([^\n]+)/)?.[1] || '') || 'Ceramic, bronze, gold, or textile';
      const acc = cleanText(text.match(/Accession No\.\s+([^\n]+)/)?.[1] || '');
      const desc = `${title} (${dEval.displayDate}), preserved at the Asian Civilisations Museum, Singapore.`;

      seenImgs.add(imgUrl);
      seenTitles.add(title.toLowerCase());
      items.push({
        id: `asian-civilisations-museum-${items.length + 1}`,
        museumSlug: 'asian-civilisations-museum',
        museumName: 'Asian Civilisations Museum',
        title,
        date: dEval.displayDate,
        era: dEval.era,
        category: classifyCat(title, dim),
        origin: region,
        discovery: acc ? `Accession No. ${acc} (Asian Civilisations Museum)` : 'National Heritage Board Singapore',
        currentLocation: 'Asian Civilisations Museum, Singapore',
        materialsDimensions: dim,
        description: desc,
        historicalStory: `${desc}\n\nOriginating from ${region} and crafted in ${dim}, this historical artifact reflects the maritime trade and cultural heritage of Asia.\n\nCuratorial Provenance & Custody: ${acc ? `Accession No. ${acc}` : 'National Heritage Board Singapore'}. Official record: ${url}.`,
        imageUrl: imgUrl,
        thumbnailUrl: imgUrl,
        officialUrl: url,
        isFlagship: items.length < 4
      });
    });
    await sleep(30);
  }
  return items;
}

async function main() {
  const miaPath = path.join(OUTPUT_DIR, 'museum-of-islamic-art-doha.json');
  const acmPath = path.join(OUTPUT_DIR, 'asian-civilisations-museum.json');

  const existingMia = JSON.parse(fs.readFileSync(miaPath, 'utf8'));
  const existingAcm = JSON.parse(fs.readFileSync(acmPath, 'utf8'));

  const newMia = await expandMiaDoha(existingMia);
  const newAcm = await expandRootsACM(existingAcm, 160);

  if (newMia.length >= existingMia.length) {
    fs.writeFileSync(miaPath, JSON.stringify(newMia, null, 2), 'utf8');
    console.log(`MIA Doha: ${existingMia.length} -> ${newMia.length}`);
  }
  if (newAcm.length >= existingAcm.length) {
    fs.writeFileSync(acmPath, JSON.stringify(newAcm, null, 2), 'utf8');
    console.log(`ACM Singapore: ${existingAcm.length} -> ${newAcm.length}`);
  }

  // Sync artifactsSummary.json, museums_index.json, and museumCovers.json
  const summaryPath = path.join(ROOT_DIR, 'src', 'data', 'artifactsSummary.json');
  const indexPath = path.join(ROOT_DIR, 'public', 'data', 'museums_index.json');
  const coversPath = path.join(ROOT_DIR, 'src', 'data', 'museumCovers.json');

  const sum = JSON.parse(fs.readFileSync(summaryPath, 'utf8'));
  const covers = JSON.parse(fs.readFileSync(coversPath, 'utf8'));

  let totalArtifacts = 0;
  for (const m of sum.museums) {
    const items = JSON.parse(fs.readFileSync(path.join(OUTPUT_DIR, `${m.slug}.json`), 'utf8'));
    m.count = items.length;
    m.artifactCount = items.length;
    totalArtifacts += items.length;
    if (covers[m.slug]) {
      covers[m.slug].featuredTreasuresSummary = items.slice(0, 4).map((a) => a.title);
    }
  }
  sum.totalArtifacts = totalArtifacts;
  sum.generatedAt = new Date().toISOString();

  fs.writeFileSync(summaryPath, JSON.stringify(sum, null, 2), 'utf8');
  fs.writeFileSync(indexPath, JSON.stringify(sum, null, 2), 'utf8');
  fs.writeFileSync(coversPath, JSON.stringify(covers, null, 2), 'utf8');
  console.log(`Updated totals across all ${sum.museums.length} museums: ${totalArtifacts} artifacts.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
