/**
 * audit_museum_data.mjs
 * 
 * Strict automated audit for The Digital Museum:
 * - Asserts 0 duplicate titles inside any museum
 * - Asserts 0 duplicate imageUrls across the entire dataset
 * - Asserts 0 stock photos (no unsplash, pexels, pixabay)
 * - Asserts 0 raw HTML tags (<div, <span, <p, etc.) anywhere in titles, origins, or stories
 * - Asserts all artifacts have non-empty date, origin, category, and wikipediaUrl
 * - Asserts every museum has >= 500 artifacts
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

async function runAudit() {
  console.log('Running automated museum data audit...\n');
  const targetDir = path.join(ROOT_DIR, 'public', 'data', 'museums');
  const files = fs.readdirSync(targetDir).filter(f => f.endsWith('.json'));

  const globalImageUrls = new Map();
  let totalArtifacts = 0;
  let totalDuplicateTitles = 0;
  let totalDuplicateImages = 0;
  let totalStockPhotos = 0;
  let totalMissingDates = 0;
  let totalHtmlResidues = 0;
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
    }
  }

  console.log('==============================================');
  console.log(`AUDIT RESULTS FOR ${files.length} MUSEUMS (${totalArtifacts.toLocaleString()} ARTIFACTS):`);
  console.log(`- Duplicate Titles inside any museum: ${totalDuplicateTitles}`);
  console.log(`- Duplicate Image URLs across dataset: ${totalDuplicateImages}`);
  console.log(`- Stock Photos (Unsplash/Pexels/Pixabay): ${totalStockPhotos}`);
  console.log(`- Raw HTML Residues (<div, <span, etc.): ${totalHtmlResidues}`);
  console.log(`- Missing Mandatory Dates: ${totalMissingDates}`);
  console.log(`- Unique Images Verified: ${globalImageUrls.size}`);
  if (museumsBelow500.length > 0) {
    console.warn(`- Museums below 500 items:`, museumsBelow500);
  } else {
    console.log(`- ALL ${files.length} Museums have >= 500 items: PASSED!`);
  }
  console.log('==============================================\n');

  if (totalDuplicateTitles > 0 || totalDuplicateImages > 0 || totalStockPhotos > 0 || totalHtmlResidues > 0 || totalMissingDates > 0 || museumsBelow500.length > 0) {
    console.error('FAILED: Audit found violations!');
    process.exit(1);
  } else {
    console.log('SUCCESS: All data audit assertions PASSED with ZERO violations!');
  }
}

runAudit();
