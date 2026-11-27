async function testFlagships() {
  const flagships = [
    { title: 'Koh-i-Noor', page: 'Koh-i-Noor' },
    { title: 'Mona Lisa', page: 'Mona_Lisa' },
    { title: 'Rosetta Stone', page: 'Rosetta_Stone' },
    { title: 'Mask of Tutankhamun', page: 'Mask_of_Tutankhamun' },
    { title: 'Nataraja', page: 'Nataraja' },
    { title: 'Dancing Girl', page: 'Dancing_Girl_(prehistoric_sculpture)' }
  ];

  for (const f of flagships) {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${f.page}`, {
      headers: { 'User-Agent': 'DigitalMuseumEducation/1.0 (pareee@local)' }
    });
    const data = await res.json();
    console.log(f.title, '=>', data.originalimage?.source || data.thumbnail?.source);
  }
}
testFlagships();
