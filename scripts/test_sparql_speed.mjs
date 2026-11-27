async function testFetchSparql(qid, limit = 50) {
  const query = `
    SELECT ?item ?itemLabel ?image ?date ?inception ?desc ?categoryLabel WHERE {
      ?item (wdt:P195|wdt:P276) wd:${qid} .
      ?item wdt:P18 ?image .
      OPTIONAL { ?item wdt:P571 ?inception }
      OPTIONAL { ?item wdt:P575 ?date }
      OPTIONAL { ?item wdt:P31 ?category }
      OPTIONAL { ?item schema:description ?desc . FILTER(LANG(?desc) = "en") }
      SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
    } LIMIT ${limit}
  `;
  const url = 'https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(query);
  const start = Date.now();
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'DigitalMuseum/1.0 (sparql-test@pareee.local)',
      'Accept': 'application/sparql-results+json'
    }
  });
  const data = await res.json();
  console.log(`QID ${qid}: received ${data.results?.bindings?.length} items in ${Date.now() - start}ms`);
  if (data.results?.bindings?.length > 0) {
    const s = data.results.bindings[0];
    console.log('Sample:', s.itemLabel?.value, '|', s.image?.value, '|', s.inception?.value || s.date?.value);
  }
}

async function run() {
  await testFetchSparql('Q19675', 20); // Louvre
  await testFetchSparql('Q160236', 20); // The Met
  await testFetchSparql('Q6373', 20); // British Museum
  await testFetchSparql('Q51252', 20); // Uffizi
  await testFetchSparql('Q653433', 20); // Tokyo National Museum
}

run();
