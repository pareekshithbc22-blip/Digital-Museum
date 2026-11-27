const BUILDING_PHOTOS = {
  'national-museum-new-delhi': 'https://upload.wikimedia.org/wikipedia/commons/a/ad/India_national_museum_01.jpg',
  'indian-museum-kolkata': 'https://upload.wikimedia.org/wikipedia/commons/8/8c/Indian_Museum%2C_Courtyard%2C_Kolkata%2C_India.jpg',
  'salar-jung-museum-hyderabad': 'https://upload.wikimedia.org/wikipedia/commons/a/ac/Salar_Jung_Museum%2C_Hyderabad%2C_India.jpg',
  'csmvs-mumbai': 'https://upload.wikimedia.org/wikipedia/commons/7/79/Chhatrapati_Shivaji_Maharaj_Vastu_Sangrahalaya.jpg',
  'government-museum-chennai': 'https://upload.wikimedia.org/wikipedia/commons/6/66/Madras_museum_theatre_in_October_2007.jpg',
  'british-museum': 'https://upload.wikimedia.org/wikipedia/commons/3/3a/British_Museum_from_NE_2.JPG',
  'tower-of-london': 'https://upload.wikimedia.org/wikipedia/commons/e/ec/Tower_of_London_from_the_Shard_%288515883950%29.jpg',
  'victoria-and-albert-museum': 'https://upload.wikimedia.org/wikipedia/commons/a/ae/Facade_of_the_Victoria_and_Albert_Museum%2C_London-14279991463.jpg',
  'national-gallery-london': 'https://upload.wikimedia.org/wikipedia/commons/f/f6/Galer%C3%ADa_Nacional%2C_Londres%2C_Inglaterra%2C_2014-08-07%2C_DD_036.JPG',
  'grand-egyptian-museum': 'https://upload.wikimedia.org/wikipedia/commons/0/04/Grand_Egyptian_Museum_2025.jpg',
  'egyptian-museum-cairo': 'https://upload.wikimedia.org/wikipedia/commons/d/d1/Facade_of_the_Egyptian_Museum%2C_Tahrir_Square%2C_Cairo%2C_Egypt1.jpg',
  'louvre-museum': 'https://upload.wikimedia.org/wikipedia/commons/6/66/Louvre_Museum_Wikimedia_Commons.jpg',
  'musee-d-orsay': 'https://upload.wikimedia.org/wikipedia/commons/7/7c/Mus%C3%A9e_d%27Orsay%2C_North-West_view%2C_Paris_7e_140402.jpg',
  'uffizi-gallery': 'https://upload.wikimedia.org/wikipedia/commons/d/d7/Florence%2C_Italy_-_panoramio_%28125%29.jpg',
  'vatican-museums': 'https://upload.wikimedia.org/wikipedia/commons/f/f8/Vatican_Museums_entrance_2016.jpg',
  'capitoline-museums': 'https://upload.wikimedia.org/wikipedia/commons/3/34/0_Cordonata_-_Dioscuri_-_Palazzo_Senatorio.JPG',
  'the-metropolitan-museum-of-art': 'https://upload.wikimedia.org/wikipedia/commons/3/30/Metropolitan_Museum_of_Art_%28The_Met%29_-_Central_Park%2C_NYC.jpg',
  'smithsonian-natural-history': 'https://upload.wikimedia.org/wikipedia/commons/e/ea/National_Museum_of_Natural_History_-_2026_%2855255088887%29.jpg',
  'national-gallery-of-art-dc': 'https://upload.wikimedia.org/wikipedia/commons/2/2a/National_Gallery_of_Art_-_2026_%2855255088792%29.jpg',
  'acropolis-museum': 'https://upload.wikimedia.org/wikipedia/commons/2/22/New_Acropolis_Museum_building_in_Athens%2C_Greece.jpg',
  'national-archaeological-museum-athens': 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Arch%C3%A4ologisches_Nationalmuseum_Athen.jpg',
  'palace-museum-beijing': 'https://upload.wikimedia.org/wikipedia/commons/6/67/Hall_of_Supreme_Harmony.JPG',
  'national-museum-of-china': 'https://upload.wikimedia.org/wikipedia/commons/0/08/62684-Beijing-Tiananmen-Square_%2828609003992%29.jpg',
  'tokyo-national-museum': 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Tokyo_National_Museum%2C_Honkan_2010.jpg',
  'kyoto-national-museum': 'https://upload.wikimedia.org/wikipedia/commons/c/ca/260214_Kyoto_National_Museum_Kyoto_Japan04bs4.jpg'
};

async function checkAll() {
  for (const [k, v] of Object.entries(BUILDING_PHOTOS)) {
    try {
      const res = await fetch(v, { method: 'HEAD', headers: { 'User-Agent': 'DigitalMuseum/1.0' } });
      console.log(k, res.status);
    } catch (e) {
      console.error(k, 'ERROR:', e.message);
    }
  }
}

checkAll();
