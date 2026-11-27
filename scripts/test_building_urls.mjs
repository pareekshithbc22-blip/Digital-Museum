const BUILDING_URLS = {
  'national-museum-new-delhi': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/National_Museum_New_Delhi_building.jpg/1200px-National_Museum_New_Delhi_building.jpg',
  'indian-museum-kolkata': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Indian_Museum%2C_Courtyard%2C_Kolkata%2C_India.jpg/1200px-Indian_Museum%2C_Courtyard%2C_Kolkata%2C_India.jpg',
  'salar-jung-museum-hyderabad': 'https://upload.wikimedia.org/wikipedia/commons/a/ac/Salar_Jung_Museum%2C_Hyderabad%2C_India.jpg',
  'csmvs-mumbai': 'https://upload.wikimedia.org/wikipedia/commons/7/79/Chhatrapati_Shivaji_Maharaj_Vastu_Sangrahalaya.jpg',
  'government-museum-chennai': 'https://upload.wikimedia.org/wikipedia/commons/6/66/Madras_museum_theatre_in_October_2007.jpg',
  'british-museum': 'https://upload.wikimedia.org/wikipedia/commons/3/3a/British_Museum_from_NE_2.JPG',
  'tower-of-london': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Tower_of_London_from_the_Shard_%288515883950%29.jpg/1200px-Tower_of_London_from_the_Shard_%288515883950%29.jpg',
  'victoria-and-albert-museum': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Victoria_and_Albert_Museum_front_view_2017.jpg/1200px-Victoria_and_Albert_Museum_front_view_2017.jpg',
  'national-gallery-london': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Galer%C3%ADa_Nacional%2C_Londres%2C_Inglaterra%2C_2014-08-07%2C_DD_036.JPG/1200px-Galer%C3%ADa_Nacional%2C_Londres%2C_Inglaterra%2C_2014-08-07%2C_DD_036.JPG',
  'grand-egyptian-museum': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Grand_Egyptian_Museum_at_night.jpg/1200px-Grand_Egyptian_Museum_at_night.jpg',
  'egyptian-museum-cairo': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Egyptian_Museum_Cairo_01.jpg/1200px-Egyptian_Museum_Cairo_01.jpg',
  'louvre-museum': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/66/Louvre_Museum_Wikimedia_Commons.jpg/1200px-Louvre_Museum_Wikimedia_Commons.jpg',
  'musee-d-orsay': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Mus%C3%A9e_d%27Orsay%2C_North-West_view%2C_Paris_7e_140402.jpg/1200px-Mus%C3%A9e_d%27Orsay%2C_North-West_view%2C_Paris_7e_140402.jpg',
  'uffizi-gallery': 'https://upload.wikimedia.org/wikipedia/commons/d/d7/Florence%2C_Italy_-_panoramio_%28125%29.jpg',
  'vatican-museums': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/06/Vatican_Museums_Spiral_Staircase_2012.jpg/1200px-Vatican_Museums_Spiral_Staircase_2012.jpg',
  'capitoline-museums': 'https://upload.wikimedia.org/wikipedia/commons/3/34/0_Cordonata_-_Dioscuri_-_Palazzo_Senatorio.JPG',
  'the-metropolitan-museum-of-art': 'https://upload.wikimedia.org/wikipedia/commons/3/30/Metropolitan_Museum_of_Art_%28The_Met%29_-_Central_Park%2C_NYC.jpg',
  'smithsonian-natural-history': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/National_Museum_of_Natural_History_-_2026_%2855255088887%29.jpg/1200px-National_Museum_of_Natural_History_-_2026_%2855255088887%29.jpg',
  'national-gallery-of-art-dc': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/National_Gallery_of_Art_-_2026_%2855255088792%29.jpg/1200px-National_Gallery_of_Art_-_2026_%2855255088792%29.jpg',
  'acropolis-museum': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Acropolis_Museum_2010.jpg/1200px-Acropolis_Museum_2010.jpg',
  'national-archaeological-museum-athens': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Arch%C3%A4ologisches_Nationalmuseum_Athen.jpg/1200px-Arch%C3%A4ologisches_Nationalmuseum_Athen.jpg',
  'palace-museum-beijing': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Hall_of_Supreme_Harmony_Forbidden_City_Beijing.jpg/1200px-Hall_of_Supreme_Harmony_Forbidden_City_Beijing.jpg',
  'national-museum-of-china': 'https://upload.wikimedia.org/wikipedia/commons/0/08/62684-Beijing-Tiananmen-Square_%2828609003992%29.jpg',
  'tokyo-national-museum': 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Tokyo_National_Museum%2C_Honkan_2010.jpg',
  'kyoto-national-museum': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/260214_Kyoto_National_Museum_Kyoto_Japan04bs4.jpg/1200px-260214_Kyoto_National_Museum_Kyoto_Japan04bs4.jpg'
};

async function testBuildingUrls() {
  for (const [slug, url] of Object.entries(BUILDING_URLS)) {
    try {
      const res = await fetch(url, { method: 'HEAD', headers: { 'User-Agent': 'DigitalMuseumBot/1.0' } });
      console.log(slug, res.status);
    } catch (e) {
      console.error(slug, 'FAIL:', e.message);
    }
  }
}

testBuildingUrls();
