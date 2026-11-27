async function testSearch500() {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=Chhatrapati+Shivaji+Maharaj+Vastu+Sangrahalaya&gsrnamespace=6&gsrlimit=500&prop=imageinfo&iiprop=url|extmetadata&format=json&origin=*`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'DigitalMuseumEducation/1.0 (https://digitalmuseum.org; pareee@gmail.com)'
    }
  });
  const data = await res.json();
  const pages = Object.values(data.query?.pages || {});
  console.log('Single search request returned files:', pages.length);
  if (pages.length > 0) {
    console.log('Sample file:', pages[0].title, pages[0].imageinfo?.[0]?.url);
  }
}
testSearch500();
