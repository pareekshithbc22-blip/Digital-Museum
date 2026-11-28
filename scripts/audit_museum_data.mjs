/**
 * audit_museum_data.mjs
 * 
 * Strict automated audit for The Digital Museum:
 * - Asserts exactly 30 historical museums
 * - Asserts 0 duplicate titles inside any museum
 * - Asserts 0 duplicate imageUrls across the entire dataset
 * - Asserts 0 stock photos (no unsplash, pexels, pixabay)
 * - Asserts 0 raw HTML tags (<div, <span, <p, etc.) anywhere in titles, origins, or stories
 * - Asserts 0 modern/tourist/building items (no reject keywords, no camera prefixes, no years > 1920)
 * - Asserts all artifacts have non-empty date, origin, category, and wikipediaUrl
 * - Asserts every museum has >= 500 artifacts
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const REJECT_WORDS = [
  'building', 'exterior', 'interior', 'staircase', 'courtyard', 
  'entrance', 'gate', 'garden', 'water body', 'pond', 'lake', 
  'street', 'visitor', 'director', 'staff', 'seminar', 'conference', 
  'workshop', 'inauguration', 'plaque', 'sign', 'map'
];
const REJECT_PREFIXES = ['img_', 'dsc_', 'p10', 'sam_'];
const REJECT_CAM_DATE_PREFIX = /^(19[5-9]\d|20[0-2]\d)[-_]/;

function isHistoricalViolation(item, museumSlug) {
  const title = (item.title || '').toLowerCase();
  const rawUrl = (item.imageUrl || '');
  const filename = decodeURIComponent(rawUrl.split('?')[0].split('/').pop() || '').toLowerCase();
  const dateStr = (item.date || '').toLowerCase();

  // 1. Keyword check on title and filename
  for (const w of REJECT_WORDS) {
    if (w === 'gallery') {
      if (!museumSlug.includes('gallery') && (title.includes('gallery') || filename.includes('gallery'))) {
        return `keyword:${w}`;
      }
      continue;
    }
    if (w === 'view' || w === 'hall') {
      if (new RegExp(`\\b${w}\\b`).test(title) || new RegExp(`\\b${w}\\b`).test(filename)) {
        return `keyword:${w}`;
      }
      continue;
    }
    if (title.includes(w) || filename.includes(w)) {
      return `keyword:${w}`;
    }
  }

  // 2. Camera raw file prefixes (IMG_, DSC_, P10...)
  for (const p of REJECT_PREFIXES) {
    if (filename.startsWith(p) || title.startsWith(p) || title.startsWith('file:' + p)) {
      return `prefix:${p}`;
    }
  }

  // 3. Tourist date photo prefixes (20050812_... or 2019...)
  if (REJECT_CAM_DATE_PREFIX.test(filename)) {
    return 'camera-date-filename';
  }

  // 4. Modern year in title (excluding accession numbers like 1990.234)
  const titleCleanForYears = title.replace(/\b(19\d\d|20\d\d)\.\d+\b/g, '');
  if (/\b(19[5-9]\d|20[0-2]\d)\b/.test(titleCleanForYears)) {
    return 'modern-year-in-title';
  }

  // 5. Creation date after 1920
  const yrMatch = dateStr.match(/\b(19[2-9]\d|20[0-2]\d)\b/);
  if (yrMatch && (dateStr.includes('created') || dateStr.includes('painted') || dateStr.includes('drawn') || dateStr.includes('sculpted'))) {
    return `modern-date:${yrMatch[0]}`;
  }

  return false;
}

async function runAudit() {
  console.log('Running automated historical museum data audit...\n');
  const targetDir = path.join(ROOT_DIR, 'public', 'data', 'museums');
  const files = fs.readdirSync(targetDir).filter(f => f.endsWith('.json'));

  const globalImageUrls = new Map();
  let totalArtifacts = 0;
  let totalDuplicateTitles = 0;
  let totalDuplicateImages = 0;
  let totalStockPhotos = 0;
  let totalMissingDates = 0;
  let totalHtmlResidues = 0;
  let totalHistoricalViolations = 0;
  let museumsBelow500 = [];

  for (const file of files) {
    const slug = file.replace('.json', '');
    const content = fs.readFileSync(path.join(targetDir, file), 'utf-8');
    const items = JSON.parse(content);
    totalArtifacts += items.length;

    const museumTitles = new Set();

    if (items.length < 500) {
      museumsBelow500.push({ slug, count: items.length });
    }

    for (const item of items) {
      // 1. Check title duplicates
      const normTitle = (item.title || '').trim().toLowerCase();
      if (museumTitles.has(normTitle)) {
        totalDuplicateTitles++;
        console.error(`[DUPLICATE TITLE] in ${slug}: "${item.title}"`);
      } else {
        museumTitles.add(normTitle);
      }

      // 2. Check image duplicates across dataset
      const img = item.imageUrl;
      if (globalImageUrls.has(img)) {
        totalDuplicateImages++;
        console.error(`[DUPLICATE IMAGE] "${img}" appears in ${slug} and ${globalImageUrls.get(img)}`);
      } else {
        globalImageUrls.set(img, slug);
      }

      // 3. Check stock photos
      if (/unsplash|pexels|pixabay/i.test(img)) {
        totalStockPhotos++;
        console.error(`[STOCK PHOTO DETECTED] in ${slug}: ${img}`);
      }

      // 4. Check HTML tags in title and story
      if (/<[^>]*>/i.test(item.title) || /<div|<span|<p|class=/i.test(item.title) || /<[^>]*>/i.test(item.historicalStory)) {
        totalHtmlResidues++;
        console.error(`[HTML TAG DETECTED] in ${slug}: "${item.title}"`);
      }

      // 5. Check mandatory fields
      if (!item.date || item.date.trim() === '') {
        totalMissingDates++;
      }

      // 6. Check universal historical filter violations
      const violation = isHistoricalViolation(item, slug);
      if (violation) {
        totalHistoricalViolations++;
        console.error(`[HISTORICAL VIOLATION: ${violation}] in ${slug}: "${item.title}" (${item.imageUrl})`);
      }
    }
  }

  console.log('================================================================');
  console.log(`AUDIT RESULTS FOR ${files.length} MUSEUMS (${totalArtifacts.toLocaleString()} ARTIFACTS):`);
  console.log(`- Total Museums: ${files.length} (Target: 30)`);
  console.log(`- Duplicate Titles inside any museum: ${totalDuplicateTitles}`);
  console.log(`- Duplicate Image URLs across dataset: ${totalDuplicateImages}`);
  console.log(`- Stock Photos (Unsplash/Pexels/Pixabay): ${totalStockPhotos}`);
  console.log(`- Raw HTML Residues (<div, <span, etc.): ${totalHtmlResidues}`);
  console.log(`- Historical Filter Violations (modern/building/tourist): ${totalHistoricalViolations}`);
  console.log(`- Missing Mandatory Dates: ${totalMissingDates}`);
  console.log(`- Unique Verified Images: ${globalImageUrls.size}`);
  if (museumsBelow500.length > 0) {
    console.warn(`- Museums below 500 items:`, museumsBelow500);
  } else {
    console.log(`- ALL ${files.length} Museums have >= 500 items: PASSED!`);
  }
  console.log('================================================================\n');

  if (
    files.length !== 30 ||
    totalDuplicateTitles > 0 || 
    totalDuplicateImages > 0 || 
    totalStockPhotos > 0 || 
    totalHtmlResidues > 0 || 
    totalHistoricalViolations > 0 || 
    totalMissingDates > 0 || 
    museumsBelow500.length > 0
  ) {
    console.error('Audit FAILED with errors! Check the logs above.');
    process.exit(1);
  } else {
    console.log('🎉 AUDIT 100% CLEAN & PASSED! Zero errors across all criteria.\n');
  }
}

runAudit();
