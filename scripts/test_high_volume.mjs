async function testQueries() {
  const queries = [
    { slug: 'csmvs-mumbai', q: '"Chhatrapati Shivaji Maharaj Vastu Sangrahalaya" OR "Prince of Wales Museum"' },
    { slug: 'government-museum-chennai', q: '"Government Museum, Chennai" OR "Madras Museum" bronze OR sculpture' },
    { slug: 'salar-jung-museum-hyderabad', q: '"Salar Jung Museum"' },
    { slug: 'tower-of-london', q: '"Tower of London" armour OR armor OR "crown jewels" OR "White Tower"' },
    { slug: 'egyptian-museum-cairo', q: '"Egyptian Museum" Cairo OR Tahrir' },
    { slug: 'vatican-museums', q: '"Vatican Museums" OR "Musei Vaticani" OR "Pio-Clementino"' },
    { slug: 'capitoline-museums', q: '"Capitoline Museums" OR "Musei Capitolini" OR "Palazzo dei Conservatori"' },
    { slug: 'smithsonian-natural-history', q: '"National Museum of Natural History" Washington OR Smithsonian gem OR fossil' },
    { slug: 'acropolis-museum', q: '"Acropolis Museum" Athens' },
    { slug: 'national-archaeological-museum-athens', q: '"National Archaeological Museum" Athens' },
    { slug: 'palace-museum-beijing', q: '"Palace Museum" Beijing OR "Forbidden City" collection OR porcelain' },
    { slug: 'national-museum-of-china', q: '"National Museum of China" OR "National Museum of China" bronze' },
    { slug: 'kyoto-national-museum', q: '"Kyoto National Museum"' }
  ];

  for (const item of queries) {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(item.q)}&gsrnamespace=6&gsrlimit=50&format=json&origin=*`;
    const res = await fetch(url, { headers: { 'User-Agent': 'DigitalMuseumBot/3.0' } });
    const data = await res.json();
    const count = Object.keys(data.query?.pages || {}).length;
    console.log(item.slug, '=>', count, 'files found on page 1');
    await new Promise(r => setTimeout(r, 400));
  }
}
testQueries();
