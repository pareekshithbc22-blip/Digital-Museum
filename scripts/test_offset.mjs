async function testOffset() {
  const query = 'Government Museum Chennai';
  let total = 0;
  for (let offset = 0; offset <= 300; offset += 100) {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrnamespace=6&gsrlimit=100&gsroffset=${offset}&prop=imageinfo&iiprop=url&format=json&origin=*`;
    const res = await fetch(url, { headers: { 'User-Agent': 'DigitalMuseumBot/2.0 (pareee@local)' } });
    const text = await res.text();
    try {
      const data = JSON.parse(text);
      const count = Object.keys(data.query?.pages || {}).length;
      total += count;
      console.log(`Offset ${offset}: got ${count} items. Total: ${total}`);
    } catch (e) {
      console.log('Error parsing:', text.slice(0, 100));
    }
    await new Promise(r => setTimeout(r, 600));
  }
}
testOffset();
