async function testCommons() {
  const cats = [
    'Category:Collections_of_the_National_Museum,_New_Delhi',
    'Category:National_Museum,_New_Delhi',
    'Category:Collections_of_the_Indian_Museum,_Kolkata',
    'Category:Collections_of_the_Salar_Jung_Museum',
    'Category:Collections_of_the_Chhatrapati_Shivaji_Maharaj_Vastu_Sangrahalaya',
    'Category:Collections_of_the_Government_Museum,_Chennai'
  ];

  for (const cat of cats) {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=categorymembers&gcmtitle=${encodeURIComponent(cat)}&gcmtype=file|subcat&gcmlimit=50&prop=imageinfo&iiprop=url|extmetadata&format=json&origin=*`;
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'DigitalMuseumBot/1.0' } });
      const data = await res.json();
      const pages = data.query?.pages ? Object.values(data.query.pages) : [];
      console.log(cat, 'found files/pages:', pages.length);
      if (pages.length > 0) {
        const file = pages.find(p => p.imageinfo);
        if (file) {
          console.log('Sample file title:', file.title);
          console.log('Sample file URL:', file.imageinfo[0]?.url);
          console.log('Object name/desc:', file.imageinfo[0]?.extmetadata?.ObjectName?.value || file.imageinfo[0]?.extmetadata?.ImageDescription?.value?.slice(0, 80));
        }
      }
    } catch (e) {
      console.error(cat, e.message);
    }
  }
}

testCommons();
