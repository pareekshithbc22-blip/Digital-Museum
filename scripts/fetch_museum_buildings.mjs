const WIKI_TITLES = {
  'national-museum-new-delhi': 'National_Museum,_New_Delhi',
  'indian-museum-kolkata': 'Indian_Museum,_Kolkata',
  'salar-jung-museum-hyderabad': 'Salar_Jung_Museum',
  'csmvs-mumbai': 'Chhatrapati_Shivaji_Maharaj_Vastu_Sangrahalaya',
  'government-museum-chennai': 'Government_Museum,_Chennai',
  'british-museum': 'British_Museum',
  'tower-of-london': 'Tower_of_London',
  'victoria-and-albert-museum': 'Victoria_and_Albert_Museum',
  'national-gallery-london': 'National_Gallery',
  'grand-egyptian-museum': 'Grand_Egyptian_Museum',
  'egyptian-museum-cairo': 'Egyptian_Museum',
  'louvre-museum': 'Louvre',
  'musee-d-orsay': 'Musée_d%27Orsay',
  'uffizi-gallery': 'Uffizi',
  'vatican-museums': 'Vatican_Museums',
  'capitoline-museums': 'Capitoline_Museums',
  'the-metropolitan-museum-of-art': 'Metropolitan_Museum_of_Art',
  'smithsonian-natural-history': 'National_Museum_of_Natural_History',
  'national-gallery-of-art-dc': 'National_Gallery_of_Art',
  'acropolis-museum': 'Acropolis_Museum',
  'national-archaeological-museum-athens': 'National_Archaeological_Museum,_Athens',
  'palace-museum-beijing': 'Palace_Museum',
  'national-museum-of-china': 'National_Museum_of_China',
  'tokyo-national-museum': 'Tokyo_National_Museum',
  'kyoto-national-museum': 'Kyoto_National_Museum'
};

async function fetchMuseumImages() {
  const results = {};
  for (const [slug, title] of Object.entries(WIKI_TITLES)) {
    try {
      const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${title}`, {
        headers: { 'User-Agent': 'DigitalMuseumBot/1.0 (museum-curator@pareee.local)' }
      });
      const data = await res.json();
      const img = data.originalimage?.source || data.thumbnail?.source;
      const desc = data.extract;
      console.log(`[${slug}] ${data.title}: ${img}`);
      results[slug] = {
        title: data.title,
        image: img,
        extract: desc
      };
    } catch (e) {
      console.error(slug, e.message);
    }
  }
}

fetchMuseumImages();
