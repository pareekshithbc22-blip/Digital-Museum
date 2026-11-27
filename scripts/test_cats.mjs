async function testCats() {
  const cats = [
    'Category:Chhatrapati_Shivaji_Maharaj_Vastu_Sangrahalaya',
    'Category:Prince_of_Wales_Museum',
    'Category:Government_Museum,_Chennai',
    'Category:Sculptures_in_the_Government_Museum,_Chennai',
    'Category:Bronzes_in_the_Government_Museum,_Chennai',
    'Category:Indian_Museum,_Kolkata',
    'Category:Salar_Jung_Museum'
  ];
  for (const cat of cats) {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=categorymembers&gcmtitle=${encodeURIComponent(cat)}&gcmtype=file|subcat&gcmlimit=50&format=json&origin=*`;
    const res = await fetch(url, { headers: { 'User-Agent': 'DigitalMuseumBot/1.0' } });
    const data = await res.json();
    console.log(cat, 'items:', Object.keys(data.query?.pages || {}).length);
  }
}
testCats();
