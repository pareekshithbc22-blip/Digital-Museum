async function test() {
  // Test British Museum on Wikidata
  const query = `
    SELECT ?item ?itemLabel ?image ?inception ?date ?itemDescription WHERE {
      ?item wdt:P195 wd:Q6373 .
      ?item wdt:P18 ?image .
      OPTIONAL { ?item wdt:P571 ?inception }
      OPTIONAL { ?item wdt:P575 ?date }
      SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
    } LIMIT 10
  `;
  const url = 'https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(query);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'DigitalMuseumBot/1.0 (https://digitalmuseum.org; pareee@local)',
        'Accept': 'application/sparql-results+json'
      }
    });
    console.log('SPARQL status:', res.status);
    const data = await res.json();
    console.log('SPARQL count:', data.results?.bindings?.length);
    if (data.results?.bindings?.length > 0) {
      console.log('Sample item:', data.results.bindings[0]);
    }
  } catch (e) {
    console.error('SPARQL error:', e.message);
  }

  // Test V&A API
  try {
    const vaRes = await fetch('https://api.vam.ac.uk/v2/objects/search?images=1&page_size=5');
    console.log('V&A status:', vaRes.status);
    const vaData = await vaRes.json();
    console.log('V&A count:', vaData.info?.record_count);
    if (vaData.records?.length > 0) {
      console.log('V&A sample:', vaData.records[0]._primaryTitle, vaData.records[0]._primaryDate);
      console.log('V&A image:', vaData.records[0]._images?._primary_thumbnail);
    }
  } catch (e) {
    console.error('V&A error:', e.message);
  }

  // Test Met API
  try {
    const metRes = await fetch('https://collectionapi.metmuseum.org/public/collection/v1/search?hasImages=true&q=armor');
    console.log('Met status:', metRes.status);
    const metData = await metRes.json();
    console.log('Met total:', metData.total);
    if (metData.objectIDs?.length > 0) {
      const objRes = await fetch(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${metData.objectIDs[0]}`);
      const obj = await objRes.json();
      console.log('Met obj:', obj.title, obj.objectDate, obj.primaryImageSmall);
    }
  } catch (e) {
    console.error('Met error:', e.message);
  }
}

test();
