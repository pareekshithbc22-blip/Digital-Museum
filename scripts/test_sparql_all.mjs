const MUSEUMS_QIDS = {
  'british-museum': 'Q6373',
  'louvre-museum': 'Q19675',
  'the-metropolitan-museum-of-art': 'Q160236',
  'victoria-and-albert-museum': 'Q213322',
  'national-gallery-london': 'Q180788',
  'national-gallery-of-art-dc': 'Q214867',
  'musee-d-orsay': 'Q23402',
  'uffizi-gallery': 'Q51252',
  'tokyo-national-museum': 'Q653433',
  'vatican-museums': 'Q182547',
  'capitoline-museums': 'Q211284',
  'acropolis-museum': 'Q342718',
  'national-archaeological-museum-athens': 'Q223706',
  'grand-egyptian-museum': 'Q1418575',
  'egyptian-museum-cairo': 'Q185232',
  'smithsonian-natural-history': 'Q131626',
  'tower-of-london': 'Q62378',
  'palace-museum-beijing': 'Q184432',
  'national-museum-of-china': 'Q842365',
  'kyoto-national-museum': 'Q846312',
  'national-museum-new-delhi': 'Q929424',
  'indian-museum-kolkata': 'Q1333790',
  'salar-jung-museum-hyderabad': 'Q1138883',
  'csmvs-mumbai': 'Q1087563',
  'government-museum-chennai': 'Q3531128'
};

async function testAllQids() {
  for (const [slug, qid] of Object.entries(MUSEUMS_QIDS)) {
    const query = `
      SELECT (COUNT(?item) AS ?count) WHERE {
        ?item (wdt:P195|wdt:P276) wd:${qid} .
        ?item wdt:P18 ?image .
      }
    `;
    const url = 'https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(query);
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'DigitalMuseum/3.0 (curator@pareee.local)',
          'Accept': 'application/sparql-results+json'
        }
      });
      const data = await res.json();
      console.log(slug, qid, '=>', data.results.bindings[0]?.count?.value);
    } catch (e) {
      console.error(slug, e.message);
    }
    await new Promise(r => setTimeout(r, 600));
  }
}

testAllQids();
