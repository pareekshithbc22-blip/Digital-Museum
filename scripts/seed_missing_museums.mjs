import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const QUERIES = [
  { slug: 'csmvs-mumbai', q: 'Chhatrapati Shivaji Maharaj Vastu Sangrahalaya', cat: 'Category:Chhatrapati_Shivaji_Maharaj_Vastu_Sangrahalaya' },
  { slug: 'government-museum-chennai', q: 'Government Museum Chennai bronze', cat: 'Category:Government_Museum,_Chennai' },
  { slug: 'capitoline-museums', q: 'Capitoline Museums marble statue', cat: 'Category:Collections_of_the_Capitoline_Museums' },
  { slug: 'vatican-museums', q: 'Vatican Museums sculpture statue', cat: 'Category:Collections_of_the_Vatican_Museums' },
  { slug: 'tower-of-london', q: 'Tower of London armor crown jewels', cat: 'Category:Royal_Armouries_at_the_Tower_of_London' },
  { slug: 'egyptian-museum-cairo', q: 'Egyptian Museum Cairo statue', cat: 'Category:Egyptian_Museum_(Cairo)' },
  { slug: 'acropolis-museum', q: 'Acropolis Museum sculpture marble', cat: 'Category:Collections_of_the_Acropolis_Museum' },
  { slug: 'national-archaeological-museum-athens', q: 'National Archaeological Museum Athens bronze', cat: 'Category:National_Archaeological_Museum_of_Athens' },
  { slug: 'palace-museum-beijing', q: 'Palace Museum Beijing porcelain jade', cat: 'Category:Collections_of_the_Palace_Museum' },
  { slug: 'national-museum-of-china', q: 'National Museum of China bronze cauldron', cat: 'Category:Collections_of_the_National_Museum_of_China' },
  { slug: 'kyoto-national-museum', q: 'Kyoto National Museum buddhist bronze', cat: 'Category:Collections_of_the_Kyoto_National_Museum' }
];

async function seed() {
  for (const item of QUERIES) {
    const filePath = path.join(ROOT_DIR, 'src', 'data', 'artifacts', `${item.slug}.json`);
    let existing = [];
    if (fs.existsSync(filePath)) {
      try {
        existing = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      } catch (e) {}
    }
    if (existing.length >= 100) {
      console.log(`${item.slug} already has ${existing.length} items. Skipping.`);
      continue;
    }

    console.log(`Seeding ${item.slug}...`);
    const fetched = [];
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(item.q)}&gsrnamespace=6&gsrlimit=50&prop=imageinfo&iiprop=url|extmetadata&format=json&origin=*`;
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'DigitalMuseumBot/2.0' } });
      const data = await res.json();
      const pages = Object.values(data.query?.pages || {});
      for (const p of pages) {
        const img = p.imageinfo?.[0]?.url;
        if (!img || /\.(svg|pdf|djvu|ogg|webm|mp3)$/i.test(img)) continue;
        const meta = p.imageinfo[0].extmetadata || {};
        const title = meta.ObjectName?.value || p.title.replace(/^File:/, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ');
        fetched.push({
          id: `${item.slug}-seed-${fetched.length + 1}`,
          museumSlug: item.slug,
          museumName: item.slug,
          title,
          date: 'Historical Period',
          era: 'Medieval',
          category: 'Sculptures',
          origin: 'Regional Archeological Find',
          discovery: 'Documented in museum accession register',
          currentLocation: 'Main Exhibition Hall',
          materialsDimensions: 'Authentic museum collection object',
          description: `Historical treasure preserved in the permanent archives.`,
          historicalStory: 'Authentic artifact from the collection.',
          imageUrl: img,
          wikipediaUrl: 'https://en.wikipedia.org',
          isFlagship: false
        });
      }
      console.log(`  - Seeding got ${fetched.length} files for ${item.slug}`);
      if (fetched.length > 0) {
        fs.writeFileSync(filePath, JSON.stringify(fetched, null, 2), 'utf-8');
      }
    } catch (e) {
      console.error(e.message);
    }
    await new Promise(r => setTimeout(r, 800));
  }
}

seed();
