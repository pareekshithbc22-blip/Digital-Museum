async function getOriginalImages() {
  const titles = [
    { slug: 'national-museum-new-delhi', page: 'National_Museum,_New_Delhi' },
    { slug: 'indian-museum-kolkata', page: 'Indian_Museum,_Kolkata' },
    { slug: 'salar-jung-museum-hyderabad', page: 'Salar_Jung_Museum' },
    { slug: 'csmvs-mumbai', page: 'Chhatrapati_Shivaji_Maharaj_Vastu_Sangrahalaya' },
    { slug: 'government-museum-chennai', page: 'Government_Museum,_Chennai' },
    { slug: 'british-museum', page: 'British_Museum' },
    { slug: 'tower-of-london', page: 'Tower_of_London' },
    { slug: 'victoria-and-albert-museum', page: 'Victoria_and_Albert_Museum' },
    { slug: 'national-gallery-london', page: 'National_Gallery' },
    { slug: 'grand-egyptian-museum', page: 'Grand_Egyptian_Museum' },
    { slug: 'egyptian-museum-cairo', page: 'Egyptian_Museum_(Cairo)' },
    { slug: 'louvre-museum', page: 'Louvre' },
    { slug: 'musee-d-orsay', page: 'Musée_d%27Orsay' },
    { slug: 'uffizi-gallery', page: 'Uffizi' },
    { slug: 'vatican-museums', page: 'Vatican_Museums' },
    { slug: 'capitoline-museums', page: 'Capitoline_Museums' },
    { slug: 'the-metropolitan-museum-of-art', page: 'Metropolitan_Museum_of_Art' },
    { slug: 'smithsonian-natural-history', page: 'National_Museum_of_Natural_History' },
    { slug: 'national-gallery-of-art-dc', page: 'National_Gallery_of_Art' },
    { slug: 'acropolis-museum', page: 'Acropolis_Museum' },
    { slug: 'national-archaeological-museum-athens', page: 'National_Archaeological_Museum,_Athens' },
    { slug: 'palace-museum-beijing', page: 'Palace_Museum' },
    { slug: 'national-museum-of-china', page: 'National_Museum_of_China' },
    { slug: 'tokyo-national-museum', page: 'Tokyo_National_Museum' },
    { slug: 'kyoto-national-museum', page: 'Kyoto_National_Museum' }
  ];

  for (const item of titles) {
    try {
      const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${item.page}`, {
        headers: { 'User-Agent': 'DigitalMuseum/1.0 (contact@digitalmuseum.org)' }
      });
      const data = await res.json();
      const orig = data.originalimage?.source;
      const thumb = data.thumbnail?.source;
      console.log(item.slug, 'ORIGINAL:', orig);
    } catch (e) {
      console.error(item.slug, e.message);
    }
  }
}

getOriginalImages();
