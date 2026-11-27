// Test generating 500 items for a museum using real Commons category + SPARQL
import fs from 'fs';

async function testFetchMuseum(cat, qid, target = 520) {
  const items = [];
  const seenUrls = new Set();

  console.log(`Testing museum fetch for QID ${qid} and Cat ${cat}...`);

  // 1. Try SPARQL first
  if (qid) {
    try {
      const sparqlQuery = `
        SELECT ?item ?itemLabel ?image ?date ?inception ?desc WHERE {
          ?item (wdt:P195|wdt:P276) wd:${qid} .
          ?item wdt:P18 ?image .
          OPTIONAL { ?item wdt:P571 ?inception }
          OPTIONAL { ?item wdt:P575 ?date }
          OPTIONAL { ?item schema:description ?desc . FILTER(LANG(?desc) = "en") }
          SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
        } LIMIT 800
      `;
      const url = 'https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(sparqlQuery);
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'DigitalMuseum/1.0 (sparql@pareee.local)',
          'Accept': 'application/sparql-results+json'
        }
      });
      const data = await res.json();
      const bindings = data.results?.bindings || [];
      console.log(`SPARQL returned ${bindings.length} items`);
      for (const b of bindings) {
        let imgUrl = b.image?.value;
        if (!imgUrl) continue;
        if (imgUrl.startsWith('http://commons.wikimedia.org/wiki/Special:FilePath/')) {
          const fn = imgUrl.split('/').pop();
          imgUrl = `https://commons.wikimedia.org/wiki/Special:FilePath/${fn}`;
        }
        if (seenUrls.has(imgUrl)) continue;
        seenUrls.add(imgUrl);

        items.push({
          title: b.itemLabel?.value || 'Historical Masterpiece',
          imageUrl: imgUrl,
          rawDate: b.inception?.value || b.date?.value,
          desc: b.desc?.value
        });
      }
    } catch (e) {
      console.error('SPARQL err:', e.message);
    }
  }

  // 2. Query Commons category if more needed
  if (items.length < target && cat) {
    let gcmcontinue = null;
    let page = 0;
    while (items.length < target && page < 10) {
      page++;
      let url = `https://commons.wikimedia.org/w/api.php?action=query&generator=categorymembers&gcmtitle=${encodeURIComponent(cat)}&gcmtype=file&gcmlimit=100&prop=imageinfo&iiprop=url|extmetadata&format=json&origin=*`;
      if (gcmcontinue) url += `&gcmcontinue=${encodeURIComponent(gcmcontinue)}`;
      try {
        const res = await fetch(url, { headers: { 'User-Agent': 'DigitalMuseumBot/1.0' } });
        const data = await res.json();
        const pages = Object.values(data.query?.pages || {});
        for (const p of pages) {
          const url = p.imageinfo?.[0]?.url;
          if (!url || seenUrls.has(url)) continue;
          // Filter out svg, pdf, djvu, audio, video
          if (/\.(svg|pdf|djvu|ogg|webm|mp3)$/i.test(url)) continue;
          seenUrls.add(url);
          const meta = p.imageinfo[0].extmetadata || {};
          const title = p.title.replace(/^File:/, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ');
          items.push({
            title: meta.ObjectName?.value || title,
            imageUrl: url,
            rawDate: meta.DateTimeOriginal?.value || meta.DateTime?.value,
            desc: meta.ImageDescription?.value
          });
        }
        if (data.continue?.gcmcontinue) {
          gcmcontinue = data.continue.gcmcontinue;
        } else {
          break;
        }
      } catch (e) {
        console.error('Commons err:', e.message);
        break;
      }
    }
  }

  console.log(`Fetched total ${items.length} items for ${cat || qid}`);
}

async function run() {
  await testFetchMuseum('Category:National_Museum,_New_Delhi', 'Q929424', 300);
}

run();
