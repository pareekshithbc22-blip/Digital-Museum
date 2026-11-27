async function searchCommonsFiles() {
  const queries = [
    { slug: 'national-museum-new-delhi', q: 'National Museum New Delhi facade' },
    { slug: 'victoria-and-albert-museum', q: 'Victoria and Albert Museum London facade' },
    { slug: 'grand-egyptian-museum', q: 'Grand Egyptian Museum' },
    { slug: 'egyptian-museum-cairo', q: 'Egyptian Museum Cairo Tahrir' },
    { slug: 'vatican-museums', q: 'Vatican Museums entrance Rome' },
    { slug: 'acropolis-museum', q: 'Acropolis Museum Athens building' },
    { slug: 'palace-museum-beijing', q: 'Forbidden City Hall of Supreme Harmony' }
  ];

  for (const item of queries) {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(item.q)}&gsrnamespace=6&gsrlimit=3&prop=imageinfo&iiprop=url&format=json&origin=*`;
    const res = await fetch(url, { headers: { 'User-Agent': 'DigitalMuseumBot/1.0' } });
    const data = await res.json();
    const pages = Object.values(data.query?.pages || {});
    console.log(item.slug, pages.map(p => ({ title: p.title, url: p.imageinfo?.[0]?.url })));
  }
}

searchCommonsFiles();
