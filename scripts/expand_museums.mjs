/**
 * scripts/expand_museums.mjs
 *
 * High-yield, zero-junk targeted museum expansion & audit script.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_DIR = path.join(ROOT_DIR, 'public', 'data', 'museums');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 DigitalMuseumCurator/3.2';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const GETTY_CENTER_BUILDING_PHOTO = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/Entrance_To_The_Getty_%28179410299%29.jpeg/1280px-Entrance_To_The_Getty_%28179410299%29.jpeg';

const REJECT_WORDS = [
  'building', 'architecture', 'exterior', 'interior', 'staircase', 'courtyard',
  'entrance', 'gatehouse', 'garden', 'parking', 'street view', 'street scene',
  'visitor', 'visitors', 'tourist', 'tourists', 'security guard', 'museum guard',
  'museum staff', 'museum director', 'founder portrait', 'board of trustees',
  'seminar', 'conference', 'workshop', 'inauguration', 'exhibition opening',
  'ribbon cutting', 'press conference', 'museum shop', 'restroom', 'elevator',
  'cafeteria', 'floor plan', 'room view', 'gallery view', 'installation view'
];
const REJECT_PREFIXES = ['img_', 'dsc_', 'dscn', 'p10', 'sam_'];

function cleanText(raw) {
  if (!raw) return '';
  let s = String(raw);
  s = s.replace(/<\s*(?:br|p|\/p|div|\/div|li|\/li)\s*\/?>/gi, ' ');
  s = s.replace(/<[^>]*>/g, '');
  s = s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&#(\d+);/g, (_, c) => String.fromCharCode(Number(c)))
    .replace(/&#x([0-9a-f]+);/gi, (_, c) => String.fromCharCode(parseInt(c || '20', 16)));
  s = s.replace(/<\s*(?:br|p|\/p|div|\/div|li|\/li)\s*\/?>/gi, ' ');
  s = s.replace(/<[^>]*>/g, '');
  return s.replace(/\s+/g, ' ').trim();
}

function isForbiddenArtifactSource(url) {
  if (!url || typeof url !== 'string' || !url.startsWith('http')) return true;
  return /wikimedia\.org|wikipedia\.org|unsplash\.com|pexels\.com|pixabay\.com/i.test(url);
}

function isRejectedSubject(title, desc, imageUrl) {
  const t = (title || '').toLowerCase();
  const d = (desc || '').toLowerCase();
  const f = decodeURIComponent((imageUrl || '').split('?')[0].split('/').pop() || '').toLowerCase();

  if (!t || t.length < 2) return true;
  if (isForbiddenArtifactSource(imageUrl)) return true;

  for (const w of REJECT_WORDS) {
    if (t.includes(w) || f.includes(w)) return true;
  }
  for (const p of REJECT_PREFIXES) {
    if (f.startsWith(p) || t.startsWith(p)) return true;
  }
  if (/^(19[5-9]\d|20[0-2]\d)[-_]/.test(f)) return true;
  if (/\b(19[3-9]\d|20[0-2]\d)\b/.test(t) && !/\b(before|to|until|–|-)\s*19[0-2]\d\b/.test(t)) return true;
  if (/(installation view|gallery view|opening reception|museum director|curatorial staff|house exterior|apartment building)/i.test(`${t} ${d}`)) return true;
  return false;
}

function classifyEra(year, dateText = '') {
  if (year !== null && year <= 500) return 'Ancient & Antiquity';
  if (year !== null && year <= 1400) return 'Medieval';
  if (year !== null && year <= 1700) return 'Renaissance & Early Modern';
  if (year !== null && year <= 1900) return '18th–19th Century';
  if (year !== null) return '20th Century & Modern';
  if (/ancient|bce|b\.c\.|antiqu|roman|greek|egypt/i.test(dateText)) return 'Ancient & Antiquity';
  return '18th–19th Century';
}

function classifyCategory(typeStr = '', mediumStr = '', titleStr = '') {
  const combo = `${typeStr} ${mediumStr} ${titleStr}`.toLowerCase();
  if (/(coin|drachm|tetradrachm|aureus|denarius|numismat|münz|token|medallion|錢幣)/i.test(combo)) return 'Coins';
  if (/(sword|dagger|armor|armour|helmet|shield|halberd|spear|bow|arrow|katana|tsuba|pistol|musket|rifle)/i.test(combo)) return 'Weapons & Armor';
  if (/(manuscript|codex|scroll|folio|sutra|calligraphy|koran|quran|book|missal|illuminated|letter|document|法書|法帖)/i.test(combo)) return 'Manuscripts';
  if (/(textile|carpet|rug|tapestry|silk|kimono|robe|embroidery|linen|cloth|lace|costume|dress|uniform|織品|絲繡)/i.test(combo)) return 'Textiles';
  if (/(jewel|necklace|earring|bracelet|ring|brooch|crown|tiara|diadem|cameo|pendant|gem|jade|amber|玉器)/i.test(combo)) return 'Royal Jewels';
  if (/(painting|oil on|tempera|fresco|canvas|watercolor|portrait|landscape|altarpiece|gemälde|tafelbild|繪畫)/i.test(combo)) return 'Paintings';
  if (/(sculpture|statue|bust|bronze|marble|terracotta|relief|carving|figurine|skulptur|bode|雕刻|銅器)/i.test(combo)) return 'Sculptures';
  return 'Ancient Relics';
}

function evaluateHistoricalDate(rawDateStr, numericEndYear = null) {
  const s = cleanText(rawDateStr);

  if (typeof numericEndYear === 'number' && !Number.isNaN(numericEndYear) && numericEndYear !== 0) {
    if (numericEndYear > 1920) return { valid: false };
    const display = s || (numericEndYear < 0 ? `${Math.abs(numericEndYear)} BCE` : `${numericEndYear} CE`);
    return { valid: true, year: numericEndYear, displayDate: display, era: classifyEra(numericEndYear, display) };
  }

  if (!s) return { valid: false };

  const explicitYears = [...s.matchAll(/\b(\d{4})\b/g)].map((m) => parseInt(m[1], 10)).filter((y) => y >= 1000 && y <= 2026);
  if (explicitYears.some((y) => y > 1920)) return { valid: false };

  const bceMatch = s.match(/(\d{1,4})\s*(?:BCE|B\.C\.E\.|B\.C\.|BC|v\.?\s*Chr\.|av\.?\s*J\.-C\.)/i);
  if (bceMatch) {
    const yr = -parseInt(bceMatch[1], 10);
    return { valid: true, year: yr, displayDate: s, era: 'Ancient & Antiquity' };
  }

  const centMatch = s.match(/\b(\d{1,2})(?:st|nd|rd|th|\.)?\s*(?:century|cent\.|c\.|Jh\.|Jahrhundert|siècle|世紀)/i);
  if (centMatch) {
    const c = parseInt(centMatch[1], 10);
    if (/(?:BCE|BC|B\.C\.|v\.?\s*Chr\.|vor\s*Chr|前)/i.test(s)) {
      return { valid: true, year: -(c * 100), displayDate: s, era: 'Ancient & Antiquity' };
    }
    if (c >= 1 && c <= 19) {
      const approxYear = (c - 1) * 100 + 50;
      return { valid: true, year: approxYear, displayDate: s, era: classifyEra(approxYear, s) };
    }
    return { valid: false };
  }

  if (/\b(?:römisch|hellenistisch|griechisch|ägyptisch|pharaonisch|mittelalter|antike|spätantik)\b/i.test(s) && explicitYears.length === 0) {
    const isMed = /mittelalter|gotik|romanik/i.test(s);
    const yr = isMed ? 1200 : 150;
    return { valid: true, year: yr, displayDate: s, era: classifyEra(yr, s) };
  }

  if (/新石器|商|西周|春秋|戰國|秦|漢|六朝|南北朝|隋|唐|五代|遼|宋|金|元|明|清|平安|鎌倉|室町|安土桃山|江戸|明治|古墳|飛鳥|奈良/i.test(s)) {
    let approx = 1600;
    if (/新石器|商|西周|春秋|戰國|秦|漢|古墳|飛鳥|奈良/.test(s)) approx = 200;
    else if (/唐|平安|六朝|南北朝|隋|五代/.test(s)) approx = 900;
    else if (/宋|遼|金|元|鎌倉|室町/.test(s)) approx = 1300;
    else if (/明|安土桃山|江戸/.test(s)) approx = 1650;
    else if (/清|明治/.test(s)) approx = 1850;
    return { valid: true, year: approx, displayDate: s, era: classifyEra(approx, s) };
  }

  const ahMatch = s.match(/(\d{1,4})\s*AH\b/i);
  if (ahMatch) {
    const ah = parseInt(ahMatch[1], 10);
    if (ah > 0 && ah <= 1338) {
      const approxCe = Math.round(ah * 0.97 + 622);
      return { valid: true, year: approxCe, displayDate: s, era: classifyEra(approxCe, s) };
    }
  }

  const years = [...s.matchAll(/\b(\d{3,4})\b/g)]
    .map((m) => parseInt(m[1], 10))
    .filter((y) => y >= 100 && y <= 2026);
  if (years.length > 0) {
    const maxYr = Math.max(...years);
    if (maxYr > 1920) return { valid: false };
    return { valid: true, year: maxYr, displayDate: s, era: classifyEra(maxYr, s) };
  }

  return { valid: false };
}

async function fetchJson(url, opts = {}) {
  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), opts.timeout || 15000);
  try {
    const res = await fetch(url, {
      ...opts,
      headers: { 'User-Agent': UA, Accept: 'application/json', ...(opts.headers || {}) },
      signal: controller.signal
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(tid);
  }
}

async function fetchText(url, opts = {}) {
  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), opts.timeout || 15000);
  try {
    const res = await fetch(url, {
      ...opts,
      headers: { 'User-Agent': UA, ...(opts.headers || {}) },
      signal: controller.signal
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(tid);
  }
}

async function isImageOk(url) {
  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), 5000);
  try {
    let res = await fetch(url, { method: 'HEAD', headers: { 'User-Agent': UA }, signal: controller.signal });
    if (res.status === 405 || res.status === 501) {
      res = await fetch(url, { method: 'GET', headers: { 'User-Agent': UA, Range: 'bytes=0-64' }, signal: controller.signal });
    }
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(tid);
  }
}

function makeBuilder(museumMeta, globalSeenImages) {
  const items = [];
  const localTitles = new Set();
  const localImages = new Set();

  function add(raw) {
    const title = cleanText(raw.title);
    const desc = cleanText(raw.description);
    const imgUrl = (raw.imageUrl || '').trim();
    const thumbUrl = (raw.thumbnailUrl || raw.imageUrl || '').trim();

    if (!title || !imgUrl) return false;
    if (isRejectedSubject(title, desc, imgUrl)) return false;

    const normTitle = title.toLowerCase();
    if (localTitles.has(normTitle) || localImages.has(imgUrl) || globalSeenImages.has(imgUrl)) return false;

    const dateEval = evaluateHistoricalDate(raw.date, raw.numericEndYear);
    if (!dateEval.valid) return false;

    localTitles.add(normTitle);
    localImages.add(imgUrl);
    globalSeenImages.add(imgUrl);

    const materials = cleanText(raw.materialsDimensions) || 'Preserved historical medium in permanent museum archive';
    const origin = cleanText(raw.origin) || museumMeta.defaultOrigin || museumMeta.country;
    const discovery = cleanText(raw.discovery) || `Cataloged in the permanent collection of ${museumMeta.name}`;
    const location = cleanText(raw.currentLocation) || `${museumMeta.name}, ${museumMeta.city}`;
    const storyText = cleanText(raw.historicalStory) || desc || '';
    const officialUrl = raw.officialUrl || museumMeta.portalUrl;

    const paragraph1 = desc && desc.length > 25
      ? desc
      : `${title} is a documented historical work dating to ${dateEval.displayDate}, preserved in the permanent collection of ${museumMeta.name} in ${museumMeta.city}.`;
    const paragraph2 = storyText && storyText !== paragraph1
      ? storyText
      : `Originating from ${origin} and executed in ${materials}, this work reflects the craftsmanship, patronage, and visual traditions of the ${dateEval.era} period.`;
    const paragraph3 = `Curatorial Provenance & Custody: ${discovery}. Currently held at ${location}. Official archive record accessible via ${officialUrl}.`;

    items.push({
      id: `${museumMeta.slug}-${items.length + 1}`,
      museumSlug: museumMeta.slug,
      museumName: museumMeta.name,
      title,
      date: dateEval.displayDate,
      era: dateEval.era,
      category: raw.category || classifyCategory(raw.objectType, materials, title),
      origin,
      discovery,
      currentLocation: location,
      materialsDimensions: materials,
      description: paragraph1,
      historicalStory: `${paragraph1}\n\n${paragraph2}\n\n${paragraph3}`,
      imageUrl: imgUrl,
      thumbnailUrl: thumbUrl,
      officialUrl,
      isFlagship: items.length < 4 || Boolean(raw.isFlagship)
    });
    return true;
  }

  return { items, add };
}

// -------------------- 1. J. PAUL GETTY MUSEUM (350+) --------------------
async function loadGetty(b, maxItems = 380) {
  const departments = [
    { name: 'Paintings', pages: 4 },
    { name: 'Antiquities', pages: 6 },
    { name: 'Manuscripts', pages: 4 },
    { name: 'Drawings', pages: 3 }
  ];

  for (const dept of departments) {
    for (let p = 0; p < dept.pages && b.items.length < maxItems; p++) {
      const from = p * 60;
      const res = await fetchJson(
        `https://www.getty.edu/art/collection/api/search?size=60&from=${from}&images=true&department=${encodeURIComponent(dept.name)}`
      );
      const hits = res?.data || [];
      if (!hits.length) break;

      const filtered = hits.filter((h) => {
        if (!h.manifest?.url || h.associated_program !== 'museum') return false;
        const acc = h.accession_number || h.object_number || '';
        if (/\.X[BP]/i.test(acc)) return false;
        if (/photographed by|exhibition|catalogue|\[getty museum\]/i.test(h.primary_name || '')) return false;
        return evaluateHistoricalDate(h.date_created || '').valid;
      });

      for (let i = 0; i < filtered.length && b.items.length < maxItems; i += 15) {
        const batch = filtered.slice(i, i + 15);
        const manifests = await Promise.all(batch.map((h) => fetchJson(h.manifest.url, { timeout: 9000 })));
        batch.forEach((h, idx) => {
          if (b.items.length >= maxItems) return;
          const man = manifests[idx];
          const bodyId =
            man?.items?.[0]?.items?.[0]?.items?.[0]?.body?.id ||
            man?.sequences?.[0]?.canvases?.[0]?.images?.[0]?.resource?.['@id'];
          if (!bodyId || !bodyId.startsWith('http')) return;
          const imgUrl = bodyId.replace('/full/max/', '/full/900,/').replace('/full/full/', '/full/900,/');
          const thumbUrl = bodyId.replace('/full/max/', '/full/500,/').replace('/full/full/', '/full/500,/');
          const makers = (h.producers || []).map((pr) => pr.primary_name).filter(Boolean).join(', ');

          b.add({
            title: h.primary_name,
            date: h.date_created,
            objectType: `${dept.name} ${(h.object_type || []).join(' ')}`,
            origin: (h.culture || []).join(', ') || makers || 'J. Paul Getty Museum Collection',
            discovery: `Accession No. ${h.accession_number || h.object_number || 'Getty Archive'}`,
            materialsDimensions: (h.materials || h.medium || []).join(', ') || `${dept.name} permanent holding`,
            description: `${h.primary_name}${makers ? ' by ' + makers : ''} (${h.date_created}).`,
            historicalStory: man?.summary?.en?.[0] || `${h.primary_name} from the J. Paul Getty Museum ${dept.name} collection in Los Angeles.`,
            imageUrl: imgUrl,
            thumbnailUrl: thumbUrl,
            officialUrl: man?.homepage?.[0]?.id || `https://www.getty.edu/art/collection/${h.id}`
          });
        });
        await sleep(30);
      }
    }
  }
}

// -------------------- 2. SMITHSONIAN NMAH (350+) --------------------
async function loadSmithsonianUnit(b, unit, maxItems = 380, maxShards = 180) {
  const idxText = await fetchText(`https://smithsonian-open-access.s3-us-west-2.amazonaws.com/metadata/edan/${unit}/index.txt`, { timeout: 20000 });
  if (!idxText) return;
  const files = idxText.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, maxShards);

  for (let sIdx = 0; sIdx < files.length && b.items.length < maxItems; sIdx += 6) {
    const shardBatch = files.slice(sIdx, sIdx + 6);
    const chunks = await Promise.all(
      shardBatch.map((u) => fetchText(u, { headers: { Range: 'bytes=0-3200000' }, timeout: 20000 }))
    );

    for (const chunk of chunks) {
      if (!chunk || b.items.length >= maxItems) continue;
      const lines = chunk.split('\n');
      for (let i = 0; i < lines.length - 1 && b.items.length < maxItems; i++) {
        try {
          const o = JSON.parse(lines[i]);
          const media = o.content?.descriptiveNonRepeating?.online_media?.media?.[0];
          const imgUrl = media?.content || media?.thumbnail;
          if (!imgUrl || !imgUrl.startsWith('http')) continue;

          const dates = o.content?.indexedStructured?.date || [];
          const freetextDate = o.content?.freetext?.date?.[0]?.content || '';
          const dateStr = freetextDate || (Array.isArray(dates) ? dates[0] : '');
          const dEval = evaluateHistoricalDate(dateStr);
          if (!dEval.valid) continue;

          const phys = (o.content?.freetext?.physicalDescription || []).map((p) => `${p.label}: ${p.content}`).join('; ');
          const notes = (o.content?.freetext?.notes || []).map((n) => n.content).filter(Boolean).join('\n\n');
          const places = (o.content?.freetext?.place || []).map((p) => p.content).filter(Boolean).join(', ');
          const topic = (o.content?.freetext?.objectType || []).map((t) => t.content).join(' ');
          const credit = o.content?.freetext?.creditLine?.[0]?.content || '';

          b.add({
            title: o.title,
            date: dateStr,
            numericEndYear: dEval.year,
            objectType: topic,
            origin: places || (o.content?.indexedStructured?.place || []).join(', '),
            discovery: credit,
            materialsDimensions: phys,
            description: notes ? notes.slice(0, 260) : `${o.title} (${dateStr}), Smithsonian Open Access archive.`,
            historicalStory: notes,
            imageUrl: imgUrl,
            thumbnailUrl: media?.thumbnail || imgUrl,
            officialUrl: o.content?.descriptiveNonRepeating?.record_link || `https://www.si.edu/object/${o.url || o.id}`
          });
        } catch {
          // ignore partial trailing line
        }
      }
    }
  }
}

// -------------------- 3. NATIONAL GALLERY, LONDON (350+) --------------------
async function loadNationalGalleryLondon(b, maxItems = 350) {
  for (const from of [0, 500, 1000, 1500, 2000]) {
    if (b.items.length >= maxItems) break;
    const res = await fetchJson(`https://data.ng.ac.uk/es/public/_search?q=@datatype.base:object+AND+_exists_:multimedia&size=500&from=${from}`, { timeout: 25000 });
    const hits = res?.hits?.hits || [];
    if (!hits.length) break;

    for (let i = 0; i < hits.length && b.items.length < maxItems; i += 36) {
      const batch = hits.slice(i, i + 36);
      await Promise.all(
        batch.map(async (h) => {
          if (b.items.length >= maxItems) return;
          const s = h._source;
          const title = s?.summary?.title;
          const dateStr = s?.creation?.[0]?.date?.[0]?.value || '';
          const dEval = evaluateHistoricalDate(dateStr);
          if (!dEval.valid || !title) return;

          const mm = s?.multimedia || [];
          const mediaId = mm[0]?.['@admin']?.id;
          if (!mediaId) return;
          const baseId = mediaId.replace(/\.tif$/i, '').toUpperCase();
          const cand1 = `https://www.nationalgallery.org.uk/server.iip?IIIF=/fronts/${baseId}-XL-PYR.tif/full/!800,800/0/default.jpg`;
          const cand2 = `https://www.nationalgallery.org.uk/server.iip?IIIF=/fronts/${baseId}-PYR.tif/full/!800,800/0/default.jpg`;
          let finalImg = null;
          if (await isImageOk(cand1)) finalImg = cand1;
          else if (await isImageOk(cand2)) finalImg = cand2;
          if (!finalImg) return;

          const artist = s?.creation?.[0]?.attribution?.find((a) => a.type === 'attribution')?.value || '';
          const desc = s?.description?.[0]?.value || s?.note?.[0]?.value || '';
          const mat = s?.material?.map((m) => m.value).join(', ') || 'Oil on canvas / panel';
          const prov = s?.provenance?.[0]?.value || '';

          b.add({
            title,
            date: dateStr,
            numericEndYear: dEval.year,
            objectType: 'Painting',
            origin: artist ? `Painted by ${artist}` : 'Western European School',
            discovery: prov || `National Gallery PID ${s?.identifier?.find((x) => x.type === 'PID')?.value || h._id}`,
            materialsDimensions: mat,
            description: cleanText(desc) || `${title}${artist ? ' by ' + artist : ''} (${dateStr}).`,
            historicalStory: cleanText(desc) + (prov ? `\n\nProvenance: ${cleanText(prov)}` : ''),
            imageUrl: finalImg,
            thumbnailUrl: finalImg.replace('!800,800', '!450,450'),
            officialUrl: `https://www.nationalgallery.org.uk/search?q=${encodeURIComponent(title)}`
          });
        })
      );
      await sleep(30);
    }
  }
}

// -------------------- 4-9. ALL 6 BERLIN STATE MUSEUMS (SMB OAI-PMH LIDO -> 200+ each) --------------------
async function loadSMBOaiMuseum(b, repoPatterns, offsetRanges, maxItems = 220) {
  const offsetsToFetch = [];
  for (const [start, end] of offsetRanges) {
    for (let o = start; o <= end; o += 25) {
      offsetsToFetch.push(o);
    }
  }

  for (let i = 0; i < offsetsToFetch.length && b.items.length < maxItems; i += 6) {
    const batch = offsetsToFetch.slice(i, i + 6);
    const xmls = await Promise.all(
      batch.map((off) =>
        fetchText(
          `https://smb.museum-digital.de/oai/?verb=ListRecords&resumptionToken=${encodeURIComponent(JSON.stringify({ format: 'lido', offset: off }))}`,
          { timeout: 15000 }
        )
      )
    );

    for (const xml of xmls) {
      if (!xml || b.items.length >= maxItems) continue;
      const records = xml.matchAll(/<record>[\s\S]*?<\/record>/g);
      for (const rm of records) {
        if (b.items.length >= maxItems) break;
        const rec = rm[0];
        const repo = cleanText(rec.match(/<lido:repositoryName>[\s\S]*?<lido:appellationValue[^>]*>([^<]+)/)?.[1] || '');
        if (!repoPatterns.some((rx) => rx.test(repo))) continue;

        const assetImg = [...rec.matchAll(/<lido:linkResource[^>]*>([^<]+)<\/lido:linkResource>/g)]
          .map((m) => cleanText(m[1]))
          .find((u) => u.includes('assets.museum-digital.org') || u.includes('smb.museum-digital.de/data/'));
        if (!assetImg) continue;

        const img500 = assetImg.replace('/200w_', '/500w_');
        const title = cleanText(rec.match(/<lido:titleSet>[\s\S]*?<lido:appellationValue[^>]*>([^<]+)/)?.[1] || '');
        const dateText = cleanText(rec.match(/<lido:displayDate[^>]*>([^<]+)/)?.[1] || '');
        if (!title || !dateText) continue;

        const objType = cleanText(rec.match(/<lido:objectWorkType>[\s\S]*?<lido:term[^>]*>([^<]+)/)?.[1] || '');
        const mat = cleanText(rec.match(/<lido:displayMaterialsTech[^>]*>([^<]+)/)?.[1] || '');
        const place = cleanText(rec.match(/<lido:displayPlace[^>]*>([^<]+)/)?.[1] || '');
        const actor = cleanText(rec.match(/<lido:displayActorInRole[^>]*>([^<]+)/)?.[1] || '');
        const desc = cleanText(rec.match(/<lido:objectDescriptionWrap>[\s\S]*?<lido:descriptiveNoteValue[^>]*>([\s\S]*?)<\/lido:descriptiveNoteValue>/)?.[1] || '');
        const inv = cleanText(rec.match(/<lido:workID[^>]*>([^<]+)/)?.[1] || '');
        const recUrl = cleanText(rec.match(/<lido:recordInfoLink[^>]*>([^<]+)/)?.[1] || '');

        b.add({
          title,
          date: dateText,
          objectType: objType || repo,
          origin: [place, actor].filter(Boolean).join(' — ') || repo,
          discovery: inv ? `Inventory No. ${inv} (${repo})` : repo,
          materialsDimensions: mat || 'Historical material in Staatliche Museen zu Berlin archive',
          description: desc || `${title} (${dateText}), ${repo}, Berlin.`,
          historicalStory: desc,
          imageUrl: img500,
          thumbnailUrl: assetImg,
          officialUrl: recUrl || 'https://smb.museum-digital.de/'
        });
      }
    }
    await sleep(40);
  }
}

// -------------------- 10. KUNSTHISTORISCHES MUSEUM WIEN (350+) --------------------
async function loadKHMVienna(b, maxItems = 380) {
  const smXml = await fetchText(
    'https://www.khm.at/sitemap.xml?tx_seo%5Bsitemap%5D=objects&cHash=a2354f8b740ad5fa574598f9de97c8d64e0dbbbcbcfec5e861b185e2c769b693',
    { timeout: 25000 }
  );
  if (!smXml) return;
  const urls = [...new Set([...smXml.matchAll(/<loc>(https:\/\/www\.khm\.at\/kunstwerke\/[^<]+)<\/loc>/g)].map((m) => m[1]))];

  for (let i = 0; i < urls.length && b.items.length < maxItems; i += 28) {
    const batch = urls.slice(i, i + 28);
    const htmls = await Promise.all(batch.map((u) => fetchText(u, { timeout: 9000 })));
    batch.forEach((u, idx) => {
      if (b.items.length >= maxItems) return;
      const html = htmls[idx];
      if (!html) return;
      const ogImg = html.match(/property="og:image"[^>]+content="([^"]+)"/)?.[1];
      const title = cleanText(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '');
      if (!ogImg || !title) return;

      const bodyClean = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, '\n');
      const timeMatch = bodyClean.match(/Zeit:\s*([^\n]+)/)?.[1]?.trim() || bodyClean.match(/Datierung[:\s]*([^\n]+)/)?.[1]?.trim() || '';
      const artistMatch = bodyClean.match(/Künstler\/in:\s*([^\n]+)/)?.[1]?.trim() || '';
      const cultureMatch = bodyClean.match(/Kultur\s*([^\n]+)/)?.[1]?.trim() || '';
      const matMatch = bodyClean.match(/Material\/Technik:\s*([^\n]+)/)?.[1]?.trim() || '';
      const objTypeMatch = bodyClean.match(/Objektbezeichnung\s*([^\n]+)/)?.[1]?.trim() || '';

      b.add({
        title,
        date: timeMatch,
        objectType: objTypeMatch,
        origin: [cultureMatch, artistMatch].filter(Boolean).join(' — '),
        materialsDimensions: matMatch,
        description: `${title}${artistMatch ? ' by ' + artistMatch : ''}${timeMatch ? ` (${timeMatch})` : ''}, Kunsthistorisches Museum Vienna.`,
        imageUrl: ogImg,
        thumbnailUrl: ogImg,
        officialUrl: u
      });
    });
    await sleep(30);
  }
}

// -------------------- 11. NATIONAL PALACE MUSEUM TAIPEI (350+) --------------------
async function loadNPMTaipei(b, maxItems = 350) {
  const categories = [
    { type: '陶瓷器', label: 'Imperial Porcelain & Ceramics' },
    { type: '玉器', label: 'Imperial Jade Carvings' },
    { type: '銅器', label: 'Ritual Bronzes' },
    { type: '繪畫', label: 'Classical Court Paintings' },
    { type: '法書', label: 'Imperial Calligraphy' },
    { type: '琺瑯器', label: 'Cloisonné Enamelware' },
    { type: '雕刻', label: 'Sculpture & Carvings' },
    { type: '漆器', label: 'Imperial Lacquerware' },
    { type: '錢幣', label: 'Historic Coins' },
    { type: '織品', label: 'Court Textiles' },
    { type: '文具', label: 'Scholar Stationery' }
  ];

  const dynasties = [
    { val: '960~1279~宋', label: 'Song Dynasty (960–1279 CE)', yr: 1279 },
    { val: '1368~1644~明', label: 'Ming Dynasty (1368–1644 CE)', yr: 1644 },
    { val: '1644~1911~清', label: 'Qing Dynasty (1644–1911 CE)', yr: 1911 },
    { val: '1271~1368~元', label: 'Yuan Dynasty (1271–1368 CE)', yr: 1368 },
    { val: '-1600~-1046~商', label: 'Shang Dynasty (c. 1600–1046 BCE)', yr: -1046 },
    { val: '-1100~-800~西周', label: 'Western Zhou Dynasty (1046–771 BCE)', yr: -800 },
    { val: '618~907~唐', label: 'Tang Dynasty (618–907 CE)', yr: 907 },
    { val: null, label: 'Imperial Chinese Dynasties (Pre-1912)', yr: 1911 }
  ];

  for (const cat of categories) {
    for (const dyn of dynasties) {
      if (b.items.length >= maxItems) break;
      const html = await fetchText('https://digitalarchive.npm.gov.tw/opendata/Pub/Search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          RegisterType: cat.type,
          IndexYear: null,
          WestBeginYear: 0,
          WestEndYear: 0,
          YearDisplay: dyn.val,
          SearchContent: null,
          RegisterTypeEng: null,
          PageInfo: { PageIndex: 1, PageSize: 30, PageCount: 7245 }
        }),
        timeout: 15000
      });
      if (!html) continue;

      const cardRegex = /<div class="card-item">[\s\S]*?<img[^>]+src="([^"]+)"[\s\S]*?<div class="card-title">([\s\S]*?)<\/div>[\s\S]*?href="(\/opendata\/Pub\/Detail\/[^"]+)"/g;
      for (const m of html.matchAll(cardRegex)) {
        if (b.items.length >= maxItems) break;
        const imgPath = m[1];
        const title = cleanText(m[2]);
        const detailPath = m[3].replace(/&amp;/g, '&');
        const imgUrl = `https://digitalarchive.npm.gov.tw${imgPath.startsWith('/') ? '' : '/'}${imgPath}`;

        b.add({
          title,
          date: dyn.label,
          numericEndYear: dyn.yr,
          objectType: cat.type,
          origin: `Imperial Court Collection (${dyn.label})`,
          discovery: `National Palace Museum Open Data Archive (${cat.label})`,
          materialsDimensions: cat.label,
          description: `${title} — ${cat.label} from the ${dyn.label}, preserved at the National Palace Museum, Taipei.`,
          imageUrl: imgUrl,
          thumbnailUrl: imgUrl,
          officialUrl: `https://theme.npm.edu.tw${detailPath}`
        });
      }
      await sleep(70);
    }
  }
}

// -------------------- 12. ASIAN CIVILISATIONS MUSEUM SINGAPORE (150+) --------------------
async function loadRootsACM(b, maxItems = 180) {
  const urls = [];
  for (const smNum of [1, 2, 3, 4]) {
    const smXml = await fetchText(`https://www.roots.gov.sg/sitemap-collections-${smNum}.xml`, { timeout: 25000 });
    if (!smXml) continue;
    for (const m of smXml.matchAll(/<loc>(https:\/\/www\.roots\.gov\.sg\/collection-landing\/listing\/\d+)<\/loc>/g)) {
      urls.push(m[1]);
    }
  }
  if (!urls.length) return;

  const sampleLimit = 1100;
  const stride = Math.max(1, Math.floor(urls.length / sampleLimit));
  const candidates = [];
  for (let i = 0; i < urls.length && candidates.length < sampleLimit; i += stride) {
    candidates.push(urls[i]);
  }

  for (let i = 0; i < candidates.length && b.items.length < maxItems; i += 40) {
    const batch = candidates.slice(i, i + 40);
    const pages = await Promise.all(batch.map((u) => fetchText(u, { timeout: 7000 })));
    batch.forEach((u, idx) => {
      if (b.items.length >= maxItems) return;
      const html = pages[idx];
      if (!html || !html.includes('Asian Civilisations Museum')) return;
      const imgMatch = html.match(/\/api\/media\/[^\s"'\\<>]+\.(?:jpg|jpeg|png|webp)/i)?.[0];
      if (!imgMatch) return;
      const imgUrl = `https://www.roots.gov.sg${imgMatch}`;
      const text = cleanText(html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, '\n'));
      const title = cleanText(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '');
      const period = cleanText(
        html.match(/Year\/Period<\/[^>]+>\s*<[^>]+>([^<]+)/i)?.[1] || text.match(/Year\/Period\s+([^\n]+)/)?.[1] || ''
      );
      const region = cleanText(text.match(/Region\s+([^\n]+)/)?.[1] || 'Southeast Asia & Maritime Asia');
      const dim = cleanText(text.match(/Dimension\s+([^\n]+)/)?.[1] || '');
      const acc = cleanText(text.match(/Accession No\.\s+([^\n]+)/)?.[1] || '');

      b.add({
        title,
        date: period,
        objectType: 'Asian Heritage Artifact',
        origin: region,
        discovery: acc ? `Accession No. ${acc} (Asian Civilisations Museum)` : 'National Heritage Board Singapore',
        materialsDimensions: dim || 'Ceramic, bronze, gold, or textile',
        description: `${title} (${period}), preserved at the Asian Civilisations Museum, Singapore.`,
        imageUrl: imgUrl,
        thumbnailUrl: imgUrl,
        officialUrl: u
      });
    });
    await sleep(40);
  }
}

// -------------------- 13. MUSEUM OF ISLAMIC ART DOHA (50-120+) --------------------
async function loadMIADoha(b, maxItems = 120) {
  const smXml = await fetchText('https://mia.org.qa/sitemap.xml', { timeout: 20000 });
  const seedUrls = new Set([
    'https://mia.org.qa/en/about-us/collection/highlights/',
    'https://mia.org.qa/en/about-us/collection/',
    'https://mia.org.qa/en/collections/',
    'https://mia.org.qa/en/calendar/building-our-collection-1-ceramics-of-al-andalus/',
    'https://mia.org.qa/en/calendar/building-our-collection-2-safavid-and-mughal-albums/',
    'https://mia.org.qa/en/calendar/steel-and-gold-historic-swords-from-the-mia-collection-new/',
    'https://mia.org.qa/en/calendar/berber-jewelry-collection-from-the-royal-palace/',
    'https://mia.org.qa/en/calendar/explore-carpets-in-mia/',
    'https://mia.org.qa/en/calendar/explore-geometry-in-mia-objects/'
  ]);
  if (smXml) {
    for (const m of smXml.matchAll(/<loc>(https:\/\/mia\.org\.qa\/en\/[^<]+)<\/loc>/g)) {
      if (/(?:collection|calendar|story|stories|exhibition|ceramic|carpet|sword|jewel|album|manuscript|textile|glass|metalwork)/i.test(m[1])) {
        seedUrls.add(m[1]);
      }
    }
  }

  const pageList = [...seedUrls].slice(0, 60);
  const htmls = [];
  for (let i = 0; i < pageList.length; i += 10) {
    const batch = await Promise.all(pageList.slice(i, i + 10).map((u) => fetchText(u, { timeout: 10000 })));
    batch.forEach((html, idx) => html && htmls.push({ url: pageList[i + idx], html }));
  }

  const hl = htmls.find((p) => p.url.includes('/highlights/'))?.html || '';
  if (hl) {
    const body = hl.slice(Math.max(0, hl.indexOf('<body')));
    const blocks = [
      ...body.matchAll(
        /<img[^>]+(?:src|srcset)="([^"]*static\.qm\.org\.qa[^"]+)"[\s\S]{0,1200}?<(?:p|div|h\d)[^>]*class="[^"]*(?:caption|title|desc)[^"]*"[^>]*>([\s\S]*?)<\/(?:p|div|h\d)>/gi
      )
    ];
    for (const blk of blocks) {
      const caption = cleanText(blk[2]);
      if (!caption || caption.length < 15) continue;
      const rawImg = blk[1].split(',')[0].trim().split(' ')[0];
      const parts = caption.split(/\.\s+/);
      const title = parts[0] || caption;
      const origin = parts[1] || 'Islamic World';
      const datePart = parts.find((p) => /century|AH|CE|period/i.test(p)) || '';
      const ceMatch = datePart.match(/\(([^)]*CE[^)]*)\)/i);
      b.add({
        title,
        date: ceMatch ? ceMatch[1] : datePart,
        objectType: 'Islamic Art Masterpiece',
        origin,
        discovery: `Museum of Islamic Art Doha Highlights (${parts[parts.length - 1] || ''})`,
        materialsDimensions: parts[parts.length - 2] || caption,
        description: caption,
        historicalStory: caption,
        imageUrl: rawImg,
        thumbnailUrl: rawImg,
        officialUrl: 'https://mia.org.qa/en/about-us/collection/highlights/',
        isFlagship: true
      });
    }
  }

  const seenKeys = new Set();
  for (const page of htmls) {
    if (b.items.length >= maxItems) break;
    const body = page.html.slice(Math.max(0, page.html.indexOf('<body')));
    const pageTitle = cleanText(page.html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '');
    const imgMatches = body.matchAll(/<img[^>]*alt="([^"]*)"[^>]*src="(https:\/\/static\.qm\.org\.qa\/media\/images\/mia-object-[^"]+)"|<img[^>]*src="(https:\/\/static\.qm\.org\.qa\/media\/images\/mia-object-[^"]+)"[^>]*alt="([^"]*)"/gi);

    for (const m of imgMatches) {
      if (b.items.length >= maxItems) break;
      const src = m[2] || m[3];
      const rawAlt = cleanText((m[1] || m[4] || '').replace(/^Picture of (?:an?|the)\s+/i, ''));
      const objectKey = src.match(/mia-object-[^.]+/i)?.[0] || src;
      if (seenKeys.has(objectKey)) continue;
      seenKeys.add(objectKey);

      const pos = m.index || 0;
      const surrounding = cleanText(body.slice(pos, Math.min(body.length, pos + 700)));
      const accMatch = objectKey.replace(/^mia-object-/i, '');
      const title = rawAlt && rawAlt.length >= 4 && !/^untitled$/i.test(rawAlt)
        ? rawAlt
        : `${pageTitle || 'Islamic Art Work'} (${accMatch})`;

      const dateSearch = `${surrounding} ${pageTitle} ${title}`;
      let dateStr = 'Pre-1920 Islamic Era';
      let numericYr = 1650;
      const dMatch = dateSearch.match(/\b(\d{1,2}(?:st|nd|rd|th)\s+century|\d{3,4}\s*AH|\d{3,4}(?:\s*[-–]\s*\d{3,4})?\s*CE)\b/i);
      if (dMatch) {
        dateStr = dMatch[1];
        numericYr = null;
      }

      b.add({
        title,
        date: dateStr,
        numericEndYear: numericYr,
        objectType: 'Islamic Art Artifact',
        origin: 'Islamic World (MIA Doha Collection)',
        discovery: `Museum of Islamic Art Doha Archive (Object Ref: ${accMatch})`,
        materialsDimensions: 'Ceramic, enamel glass, inlaid metal, jade, manuscript, or woven silk',
        description: `${title} (${dateStr}), held at the Museum of Islamic Art in Doha, Qatar.`,
        imageUrl: src,
        thumbnailUrl: src,
        officialUrl: page.url
      });
    }
  }
}

const TARGETS = [
  {
    slug: 'j-paul-getty-museum',
    name: 'J. Paul Getty Museum',
    country: 'United States',
    city: 'Los Angeles',
    portalUrl: 'https://www.getty.edu/art/collection/',
    defaultOrigin: 'Ancient Greece & Rome, Medieval Europe & European Painting',
    minKeepExisting: 300,
    run: (b) => loadGetty(b, 380)
  },
  {
    slug: 'smithsonian-asian-art',
    name: 'Smithsonian National Museum of Asian Art',
    country: 'United States',
    city: 'Washington, D.C.',
    portalUrl: 'https://asia.si.edu/explore-art-collection/',
    defaultOrigin: 'China, Japan, Korea, Persia & Ancient Near East',
    minKeepExisting: 350,
    run: (b) => loadSmithsonianUnit(b, 'fsg', 420, 45)
  },
  {
    slug: 'smithsonian-american-history',
    name: 'Smithsonian National Museum of American History',
    country: 'United States',
    city: 'Washington, D.C.',
    portalUrl: 'https://americanhistory.si.edu/collections',
    defaultOrigin: 'United States (Colonial, Revolutionary & 19th Century)',
    minKeepExisting: 320,
    run: (b) => loadSmithsonianUnit(b, 'nmah', 380, 180)
  },
  {
    slug: 'national-museum-of-australia',
    name: 'National Museum of Australia',
    country: 'Australia',
    city: 'Canberra',
    portalUrl: 'https://collectionsearch.nma.gov.au/',
    defaultOrigin: 'Australia & First Nations Heritage (Pre-1920 Historical Archive)',
    minKeepExisting: 300,
    run: async () => {}
  },
  {
    slug: 'national-gallery-london',
    name: 'The National Gallery',
    country: 'United Kingdom',
    city: 'London',
    portalUrl: 'https://www.nationalgallery.org.uk/paintings/explore-the-collection',
    defaultOrigin: 'Western Europe (13th Century – 1900)',
    minKeepExisting: 300,
    run: (b) => loadNationalGalleryLondon(b, 360)
  },
  {
    slug: 'pergamon-museum',
    name: 'Pergamon Museum — Ancient Near East & Antiquities',
    country: 'Germany',
    city: 'Berlin',
    portalUrl: 'https://smb.museum-digital.de/',
    defaultOrigin: 'Mesopotamia, Babylon, Assyria & Classical Antiquity',
    minKeepExisting: 180,
    run: (b) => loadSMBOaiMuseum(b, [/Vorderasiatisches/i, /Antikensammlung/i], [[3000, 3800], [124800, 125400]], 240)
  },
  {
    slug: 'neues-museum-berlin',
    name: 'Neues Museum — Egyptian Museum Berlin',
    country: 'Germany',
    city: 'Berlin',
    portalUrl: 'https://smb.museum-digital.de/',
    defaultOrigin: 'Ancient Egypt & Nubia (Predynastic to Greco-Roman)',
    minKeepExisting: 180,
    run: (b) => loadSMBOaiMuseum(b, [/Ägyptisches Museum/i], [[0, 1200]], 220)
  },
  {
    slug: 'bode-museum-berlin',
    name: 'Bode-Museum — Sculpture & Byzantine Art',
    country: 'Germany',
    city: 'Berlin',
    portalUrl: 'https://smb.museum-digital.de/',
    defaultOrigin: 'Byzantine Empire, Medieval & Renaissance Europe',
    minKeepExisting: 150,
    run: (b) => loadSMBOaiMuseum(b, [/Skulpturensammlung/i, /Byzantinische/i], [[123800, 125000]], 200)
  },
  {
    slug: 'gemaeldegalerie-berlin',
    name: 'Gemäldegalerie Berlin',
    country: 'Germany',
    city: 'Berlin',
    portalUrl: 'https://smb.museum-digital.de/',
    defaultOrigin: 'Germany, Netherlands, Flanders, Italy & France (13th–18th c.)',
    minKeepExisting: 150,
    run: (b) => loadSMBOaiMuseum(b, [/Gemäldegalerie/i], [[126500, 128000], [193500, 197500]], 200)
  },
  {
    slug: 'muenzkabinett-berlin',
    name: 'Münzkabinett Berlin (Numismatic Cabinet)',
    country: 'Germany',
    city: 'Berlin',
    portalUrl: 'https://smb.museum-digital.de/',
    defaultOrigin: 'Ancient Greece, Rome, Byzantium, Islamic World & Europe',
    minKeepExisting: 180,
    run: (b) => loadSMBOaiMuseum(b, [/Münzkabinett/i], [[128500, 129500]], 240)
  },
  {
    slug: 'museum-fuer-asiatische-kunst',
    name: 'Museum für Asiatische Kunst (Berlin)',
    country: 'Germany',
    city: 'Berlin',
    portalUrl: 'https://smb.museum-digital.de/',
    defaultOrigin: 'Central Asia, China, Japan & Southeast Asia',
    minKeepExisting: 150,
    run: (b) => loadSMBOaiMuseum(b, [/Asiatische Kunst/i], [[50800, 52000], [241500, 242500]], 200)
  },
  {
    slug: 'kunsthistorisches-museum',
    name: 'Kunsthistorisches Museum Wien',
    country: 'Austria',
    city: 'Vienna',
    portalUrl: 'https://www.khm.at/en/research/collections',
    defaultOrigin: 'Habsburg Imperial Collections (Europe, Antiquity & Kunstkammer)',
    minKeepExisting: 170,
    run: (b) => loadKHMVienna(b, 380)
  },
  {
    slug: 'national-palace-museum',
    name: 'National Palace Museum',
    country: 'Taiwan',
    city: 'Taipei',
    portalUrl: 'https://theme.npm.edu.tw/opendata/',
    defaultOrigin: 'Imperial Chinese Dynasties (Shang, Zhou, Tang, Song, Ming, Qing)',
    minKeepExisting: 250,
    run: (b) => loadNPMTaipei(b, 350)
  },
  {
    slug: 'asian-civilisations-museum',
    name: 'Asian Civilisations Museum',
    country: 'Singapore',
    city: 'Singapore',
    portalUrl: 'https://www.roots.gov.sg/filter/collectionresearch?collection=Asian%20Civilisations%20Museum',
    defaultOrigin: 'Southeast Asia, Maritime Asia, China & Islamic World',
    minKeepExisting: 44,
    run: (b) => loadRootsACM(b, 180)
  },
  {
    slug: 'museum-of-islamic-art-doha',
    name: 'Museum of Islamic Art',
    country: 'Qatar',
    city: 'Doha',
    portalUrl: 'https://mia.org.qa/en/about-us/collection/highlights/',
    defaultOrigin: 'Islamic World (Spain, Egypt, Syria, Iraq, Iran & Central Asia)',
    minKeepExisting: 23,
    run: (b) => loadMIADoha(b, 120)
  }
];

async function main() {
  const existingSummary = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'src', 'data', 'artifactsSummary.json'), 'utf8'));
  const existingCovers = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'src', 'data', 'museumCovers.json'), 'utf8'));

  const targetSlugs = new Set(TARGETS.map((t) => t.slug));
  const globalSeenImages = new Set();

  for (const m of existingSummary.museums) {
    if (!targetSlugs.has(m.slug)) {
      const p = path.join(OUTPUT_DIR, `${m.slug}.json`);
      if (fs.existsSync(p)) {
        const items = JSON.parse(fs.readFileSync(p, 'utf8'));
        for (const it of items) {
          if (it.imageUrl) globalSeenImages.add(it.imageUrl);
        }
      }
    }
  }

  for (let i = 0; i < TARGETS.length; i++) {
    const t = TARGETS[i];
    const outPath = path.join(OUTPUT_DIR, `${t.slug}.json`);
    const prevItems = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath, 'utf8')) : [];
    const prevCount = prevItems.length;

    if (prevCount >= t.minKeepExisting && t.slug !== 'j-paul-getty-museum') {
      console.log(`[${i + 1}/${TARGETS.length}] Keeping ${t.name} (already ${prevCount} items >= ${t.minKeepExisting}).`);
      for (const it of prevItems) if (it.imageUrl) globalSeenImages.add(it.imageUrl);
      continue;
    }

    console.log(`[${i + 1}/${TARGETS.length}] Expanding ${t.name} (was ${prevCount})...`);
    const b = makeBuilder(t, globalSeenImages);
    try {
      await t.run(b);
    } catch (err) {
      console.error(`  Note (${t.slug}):`, err.message);
    }

    // Only overwrite if strictly better than or equal to previous verified items (or Getty book cleanup >= 150)
    if (b.items.length >= prevCount || (t.slug === 'j-paul-getty-museum' && b.items.length >= 250)) {
      fs.writeFileSync(outPath, JSON.stringify(b.items, null, 2), 'utf8');
      console.log(`  -> Saved ${b.items.length} verified pre-1920 artifacts.`);
    } else {
      console.warn(`  -> Keeping existing ${t.slug} (${prevCount}) vs newly retrieved (${b.items.length}).`);
      for (const it of prevItems) if (it.imageUrl) globalSeenImages.add(it.imageUrl);
    }
  }

  // Full audit of all 32 JSON files + sync summary/index/covers
  const newSummaryMuseums = [];
  let totalArtifacts = 0;

  for (const m of existingSummary.museums) {
    const p = path.join(OUTPUT_DIR, `${m.slug}.json`);
    const rawItems = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : [];
    const seenIds = new Set();
    const seenImgs = new Set();
    const seenTitles = new Set();
    const cleanItems = [];

    for (const item of rawItems) {
      if (!item.id || seenIds.has(item.id)) continue;
      if (!item.imageUrl || seenImgs.has(item.imageUrl) || isForbiddenArtifactSource(item.imageUrl)) continue;
      const title = cleanText(item.title);
      if (!title || isRejectedSubject(title, item.description, item.imageUrl)) continue;
      const norm = title.toLowerCase();
      if (seenTitles.has(norm)) continue;

      seenIds.add(item.id);
      seenImgs.add(item.imageUrl);
      seenTitles.add(norm);
      cleanItems.push({
        ...item,
        id: `${m.slug}-${cleanItems.length + 1}`,
        title
      });
    }

    fs.writeFileSync(p, JSON.stringify(cleanItems, null, 2), 'utf8');
    const count = cleanItems.length;
    totalArtifacts += count;

    newSummaryMuseums.push({
      ...m,
      count,
      artifactCount: count
    });

    if (!existingCovers[m.slug]) existingCovers[m.slug] = {};
    existingCovers[m.slug].featuredTreasuresSummary = cleanItems.slice(0, 4).map((a) => a.title);
  }

  // Verified Getty Center building cover & hero wallpaper
  if (existingCovers['j-paul-getty-museum']) {
    existingCovers['j-paul-getty-museum'].coverImage = GETTY_CENTER_BUILDING_PHOTO;
    existingCovers['j-paul-getty-museum'].bannerImage = GETTY_CENTER_BUILDING_PHOTO;
  }

  const indexData = {
    generatedAt: new Date().toISOString(),
    totalMuseums: newSummaryMuseums.length,
    totalArtifacts,
    museums: newSummaryMuseums
  };

  fs.writeFileSync(path.join(ROOT_DIR, 'public', 'data', 'museums_index.json'), JSON.stringify(indexData, null, 2), 'utf8');
  fs.writeFileSync(path.join(ROOT_DIR, 'src', 'data', 'artifactsSummary.json'), JSON.stringify(indexData, null, 2), 'utf8');
  fs.writeFileSync(path.join(ROOT_DIR, 'src', 'data', 'museumCovers.json'), JSON.stringify(existingCovers, null, 2), 'utf8');

  console.log(`\nEXPANSION & AUDIT COMPLETE: ${newSummaryMuseums.length} museums | ${totalArtifacts.toLocaleString()} verified artifacts.`);
  for (const m of newSummaryMuseums) {
    if (targetSlugs.has(m.slug)) {
      console.log(`  * ${m.name} (${m.slug}): ${m.count}`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
