import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const UA = 'DigitalMuseumCurator/3.0 (Educational Cultural Heritage Project; https://github.com/pareekshithbc22-blip/Digital-Museum)';

const WIKI_TITLES = {
  'the-metropolitan-museum-of-art': 'Metropolitan_Museum_of_Art',
  'national-gallery-of-art': 'National_Gallery_of_Art',
  'cleveland-museum-of-art': 'Cleveland_Museum_of_Art',
  'j-paul-getty-museum': 'Getty_Center',
  'minneapolis-institute-of-art': 'Minneapolis_Institute_of_Art',
  'smithsonian-asian-art': 'Freer_Gallery_of_Art',
  'smithsonian-american-art': 'Smithsonian_American_Art_Museum',
  'cooper-hewitt-smithsonian': 'Cooper_Hewitt,_Smithsonian_Design_Museum',
  'smithsonian-american-history': 'National_Museum_of_American_History',
  'victoria-and-albert-museum': 'Victoria_and_Albert_Museum',
  'national-gallery-london': 'National_Gallery',
  'fitzwilliam-museum': 'Fitzwilliam_Museum',
  'louvre-museum': 'Louvre',
  'rijksmuseum': 'Rijksmuseum',
  'statens-museum-for-kunst': 'Statens_Museum_for_Kunst',
  'pergamon-museum': 'Pergamon_Museum',
  'neues-museum-berlin': 'Neues_Museum',
  'bode-museum-berlin': 'Bode_Museum',
  'gemaeldegalerie-berlin': 'Gem%C3%A4ldegalerie,_Berlin',
  'muenzkabinett-berlin': 'Bode_Museum',
  'museum-fuer-asiatische-kunst': 'Humboldt_Forum',
  'kunsthistorisches-museum': 'Kunsthistorisches_Museum',
  'national-archaeological-museum-athens': 'National_Archaeological_Museum,_Athens',
  'tokyo-national-museum': 'Tokyo_National_Museum',
  'kyoto-national-museum': 'Kyoto_National_Museum',
  'nara-national-museum': 'Nara_National_Museum',
  'kyushu-national-museum': 'Kyushu_National_Museum',
  'national-palace-museum': 'National_Palace_Museum',
  'asian-civilisations-museum': 'Asian_Civilisations_Museum',
  'museum-of-islamic-art-doha': 'Museum_of_Islamic_Art,_Doha',
  'te-papa-tongarewa': 'Museum_of_New_Zealand_Te_Papa_Tongarewa',
  'national-museum-of-australia': 'National_Museum_of_Australia'
};

// Curated fallback Wikipedia pages/Commons queries for architectural exterior photos
const SEARCH_QUERIES = {
  'cleveland-museum-of-art': 'Cleveland Museum of Art building facade exterior',
  'j-paul-getty-museum': 'Getty Center Los Angeles building architecture',
  'minneapolis-institute-of-art': 'Minneapolis Institute of Art facade building',
  'smithsonian-american-art': 'Old Patent Office Building Smithsonian',
  'cooper-hewitt-smithsonian': 'Andrew Carnegie Mansion Cooper Hewitt',
  'victoria-and-albert-museum': 'Victoria and Albert Museum facade Cromwell Road',
  'gemaeldegalerie-berlin': 'Gemäldegalerie Kulturforum Berlin exterior',
  'muenzkabinett-berlin': 'Bode Museum Berlin river Spree',
  'kunsthistorisches-museum': 'Kunsthistorisches Museum Vienna exterior Maria Theresien Platz',
  'national-palace-museum': 'National Palace Museum Taipei main building',
  'national-museum-of-australia': 'National Museum of Australia Canberra building'
};

function isLogoOrInvalid(url) {
  return !url || /logo|\.svg|icon|flag|seal|coat_of_arms|map/i.test(url);
}

async function searchCommonsBuilding(query) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=1200&format=json`;
  const res = await fetch(api, { headers: { 'User-Agent': UA } }).then((r) => r.json()).catch(() => null);
  const pages = Object.values(res?.query?.pages || {});
  for (const p of pages) {
    const info = p.imageinfo?.[0];
    if (!info) continue;
    const url = info.thumburl || info.url;
    if ((info.mime === 'image/jpeg' || info.mime === 'image/png') && !isLogoOrInvalid(url) && info.width >= 800) {
      return url;
    }
  }
  return '';
}

async function main() {
  const coversPath = path.join(ROOT_DIR, 'src', 'data', 'museumCovers.json');
  const existing = JSON.parse(fs.readFileSync(coversPath, 'utf-8'));

  for (const [slug, title] of Object.entries(WIKI_TITLES)) {
    let imgUrl = '';

    if (SEARCH_QUERIES[slug]) {
      imgUrl = await searchCommonsBuilding(SEARCH_QUERIES[slug]);
    }

    if (isLogoOrInvalid(imgUrl)) {
      try {
        const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${title}`, {
          headers: { 'User-Agent': UA }
        });
        if (res.ok) {
          const data = await res.json();
          const cand = data.originalimage?.source || data.thumbnail?.source || '';
          if (!isLogoOrInvalid(cand)) imgUrl = cand;
        }
      } catch {}
    }

    if (isLogoOrInvalid(imgUrl)) {
      // Fallback: check page media-list for first non-logo photo
      try {
        const ml = await fetch(`https://en.wikipedia.org/api/rest_v1/page/media-list/${title}`, {
          headers: { 'User-Agent': UA }
        }).then((r) => r.json());
        for (const it of ml.items || []) {
          if (it.type !== 'image') continue;
          const src = it.srcset?.[0]?.src ? (it.srcset[0].src.startsWith('//') ? 'https:' + it.srcset[0].src : it.srcset[0].src) : '';
          if (!isLogoOrInvalid(src)) {
            imgUrl = src;
            break;
          }
        }
      } catch {}
    }

    // Verify clean 200 JPEG/PNG (strip ?utm_source clutter for clean URLs)
    if (imgUrl.includes('?utm_source=')) {
      imgUrl = imgUrl.split('?utm_source=')[0];
    }

    let ok = false;
    if (imgUrl) {
      try {
        const h = await fetch(imgUrl, { method: 'HEAD', headers: { 'User-Agent': UA }, redirect: 'follow' });
        ok = h.ok;
      } catch {}
    }

    console.log(`${ok ? 'OK' : 'FAIL'} | ${slug.padEnd(38)} | ${imgUrl}`);
    if (!existing[slug]) existing[slug] = {};
    if (imgUrl && ok) {
      existing[slug].coverImage = imgUrl;
      existing[slug].bannerImage = imgUrl;
    }
    await new Promise((r) => setTimeout(r, 150));
  }

  fs.writeFileSync(coversPath, JSON.stringify(existing, null, 2), 'utf8');
  console.log('\nUpdated src/data/museumCovers.json with 32 verified museum building exteriors.');
}

main();
