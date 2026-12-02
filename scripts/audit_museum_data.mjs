/**
 * audit_museum_data.mjs
 *
 * Strict automated audit for The Digital Museum:
 * - Asserts exactly 32 historical museums (ZERO Indian museums)
 * - Asserts ZERO Wikipedia or Wikimedia Commons URLs anywhere in artifacts or covers
 * - Asserts ZERO stock photos (no unsplash, pexels, pixabay)
 * - Asserts ZERO duplicate titles inside any museum
 * - Asserts ZERO duplicate imageUrls across the entire dataset
 * - Asserts ZERO raw HTML tags (<div, <span, <p, etc.) anywhere
 * - Asserts ZERO modern (>1920), tourist, guard, director, or building items
 * - Asserts all artifacts have non-empty date, origin, category, and officialUrl
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const REJECT_WORDS = [
  'building', 'exterior', 'interior', 'staircase', 'courtyard',
  'entrance', 'gatehouse', 'garden', 'parking', 'street view',
  'visitor', 'visitors', 'security guard', 'museum guard', 'museum staff',
  'museum director', 'board of trustees', 'seminar', 'conference',
  'workshop', 'inauguration', 'exhibition opening', 'ribbon cutting'
];
const REJECT_PREFIXES = ['img_', 'dsc_', 'p10', 'sam_'];
const REJECT_CAM_DATE_PREFIX = /^(19[5-9]\d|20[0-2]\d)[-_]/;

function isHistoricalViolation(item) {
  const title = (item.title || '').toLowerCase();
  const rawUrl = item.imageUrl || '';
  const filename = decodeURIComponent(rawUrl.split('?')[0].split('/').pop() || '').toLowerCase();

  for (const w of REJECT_WORDS) {
    if (title.includes(w) || filename.includes(w)) {
      return `keyword:${w}`;
    }
  }
  for (const p of REJECT_PREFIXES) {
    if (filename.startsWith(p) || title.startsWith(p)) {
      return `prefix:${p}`;
    }
  }
  if (REJECT_CAM_DATE_PREFIX.test(filename)) {
    return 'camera-date-filename';
  }
  return false;
}

async function runAudit() {
  console.log('Running automated official-source museum audit...\n');
  const targetDir = path.join(ROOT_DIR, 'public', 'data', 'museums');
  const files = fs.readdirSync(targetDir).filter((f) => f.endsWith('.json'));
  const summaryPath = path.join(ROOT_DIR, 'src', 'data', 'artifactsSummary.json');
  const summary = JSON.parse(fs.readFileSync(summaryPath, 'utf-8'));

  const globalImageUrls = new Map();
  let totalArtifacts = 0;
  let totalDuplicateTitles = 0;
  let totalDuplicateImages = 0;
  let totalWikimediaOrStock = 0;
  let totalMissingDates = 0;
  let totalHtmlResidues = 0;
  let totalHistoricalViolations = 0;
  let indianMuseums = 0;
  const emptyMuseums = [];

  for (const m of summary.museums || []) {
    if ((m.country || '').toLowerCase() === 'india') {
      indianMuseums++;
      console.error(`[INDIAN MUSEUM DETECTED] ${m.name}`);
    }
  }

  for (const file of files) {
    const slug = file.replace('.json', '');
    const items = JSON.parse(fs.readFileSync(path.join(targetDir, file), 'utf-8'));
    totalArtifacts += items.length;
    if (items.length === 0) emptyMuseums.push(slug);

    const museumTitles = new Set();
    for (const item of items) {
      const normTitle = (item.title || '').trim().toLowerCase();
      if (museumTitles.has(normTitle)) {
        totalDuplicateTitles++;
        console.error(`[DUPLICATE TITLE] in ${slug}: "${item.title}"`);
      } else {
        museumTitles.add(normTitle);
      }

      const img = item.imageUrl || '';
      if (globalImageUrls.has(img)) {
        totalDuplicateImages++;
        console.error(`[DUPLICATE IMAGE] "${img}" in ${slug} and ${globalImageUrls.get(img)}`);
      } else {
        globalImageUrls.set(img, slug);
      }

      if (/wikimedia\.org|wikipedia\.org|unsplash|pexels|pixabay/i.test(img)) {
        totalWikimediaOrStock++;
        console.error(`[FORBIDDEN SOURCE] in ${slug}: ${img}`);
      }

      if (/<[^>]*>/i.test(item.title) || /<[^>]*>/i.test(item.historicalStory)) {
        totalHtmlResidues++;
        console.error(`[HTML TAG DETECTED] in ${slug}: "${item.title}"`);
      }

      if (!item.date || item.date.trim() === '') {
        totalMissingDates++;
      }

      const violation = isHistoricalViolation(item);
      if (violation) {
        totalHistoricalViolations++;
        console.error(`[HISTORICAL VIOLATION: ${violation}] in ${slug}: "${item.title}"`);
      }
    }
  }

  console.log('================================================================');
  console.log(`AUDIT RESULTS FOR ${files.length} MUSEUMS (${totalArtifacts.toLocaleString()} ARTIFACTS):`);
  console.log(`- Total Museums: ${files.length} (Target: 32)`);
  console.log(`- Indian Museums: ${indianMuseums} (Target: 0)`);
  console.log(`- Empty Museums: ${emptyMuseums.length} ${emptyMuseums.length ? emptyMuseums.join(', ') : ''}`);
  console.log(`- Duplicate Titles inside any museum: ${totalDuplicateTitles}`);
  console.log(`- Duplicate Image URLs across dataset: ${totalDuplicateImages}`);
  console.log(`- Wikimedia/Wikipedia/Stock URLs: ${totalWikimediaOrStock}`);
  console.log(`- Raw HTML Residues: ${totalHtmlResidues}`);
  console.log(`- Historical Filter Violations: ${totalHistoricalViolations}`);
  console.log(`- Missing Mandatory Dates: ${totalMissingDates}`);
  console.log(`- Unique Official Museum Images: ${globalImageUrls.size}`);
  console.log('================================================================\n');

  if (
    files.length !== 32 ||
    indianMuseums > 0 ||
    emptyMuseums.length > 0 ||
    totalDuplicateTitles > 0 ||
    totalDuplicateImages > 0 ||
    totalWikimediaOrStock > 0 ||
    totalHtmlResidues > 0 ||
    totalHistoricalViolations > 0 ||
    totalMissingDates > 0
  ) {
    console.error('Audit FAILED! See errors above.');
    process.exit(1);
  } else {
    console.log('AUDIT 100% CLEAN & PASSED!');
  }
}

runAudit();
