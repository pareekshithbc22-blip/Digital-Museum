async function testSearchCommons() {
  const targets = [
    { name: 'CSMVS', q: 'Chhatrapati Shivaji Maharaj Vastu Sangrahalaya' },
    { name: 'Chennai', q: 'Government Museum Chennai' },
    { name: 'Salar Jung', q: 'Salar Jung Museum' },
    { name: 'Tower of London', q: 'Tower of London armor OR crown jewels' },
    { name: 'Vatican', q: 'Vatican Museums' },
    { name: 'Capitoline', q: 'Capitoline Museums' },
    { name: 'Cairo Museum', q: 'Egyptian Museum Cairo' },
    { name: 'Acropolis', q: 'Acropolis Museum' },
    { name: 'Athens Arch', q: 'National Archaeological Museum Athens' },
    { name: 'Palace Museum', q: 'Palace Museum Beijing' },
    { name: 'China Museum', q: 'National Museum of China' },
    { name: 'Kyoto', q: 'Kyoto National Museum' },
    { name: 'Smithsonian', q: 'National Museum of Natural History Washington' }
  ];

  for (const t of targets) {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(t.q)}&gsrnamespace=6&gsrlimit=50&prop=imageinfo&iiprop=url&format=json&origin=*`;
    const res = await fetch(url, { headers: { 'User-Agent': 'DigitalMuseumBot/2.0' } });
    const data = await res.json();
    const count = Object.keys(data.query?.pages || {}).length;
    console.log(t.name, 'found:', count);
  }
}

testSearchCommons();
