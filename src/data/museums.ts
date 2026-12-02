import { Museum } from '../types';
import museumCovers from './museumCovers.json';

type CoverEntry = {
  coverImage?: string;
  bannerImage?: string;
  featuredTreasuresSummary?: string[];
};

const covers = museumCovers as Record<string, CoverEntry>;

function withCovers(base: Omit<Museum, 'coverImage' | 'bannerImage' | 'featuredTreasuresSummary'> & { fallbackHighlights: string[] }): Museum {
  const c = covers[base.slug] || {};
  return {
    slug: base.slug,
    name: base.name,
    country: base.country,
    city: base.city,
    estYear: base.estYear,
    shortDesc: base.shortDesc,
    fullDesc: base.fullDesc,
    portalUrl: base.portalUrl,
    coverImage: c.coverImage || '',
    bannerImage: c.bannerImage || c.coverImage || '',
    featuredTreasuresSummary: c.featuredTreasuresSummary && c.featuredTreasuresSummary.length > 0
      ? c.featuredTreasuresSummary
      : base.fallbackHighlights
  };
}

export const MUSEUMS: Museum[] = [
  // United States (9 museums)
  withCovers({
    slug: 'the-metropolitan-museum-of-art',
    name: 'The Metropolitan Museum of Art',
    country: 'United States',
    city: 'New York',
    estYear: 1870,
    portalUrl: 'https://www.metmuseum.org/art/collection',
    shortDesc: 'The largest art museum in the Americas, presenting over 5,000 years of art from every corner of the world.',
    fullDesc: 'Located on Fifth Avenue in New York City, The Met’s encyclopedic collection spans ancient Egyptian temples, classical Greek and Roman sculpture, Islamic calligraphy, medieval European arms and armor, and master paintings.',
    fallbackHighlights: ['Temple of Dendur', 'European Old Masters', 'Medieval Arms & Armor', 'Ancient Near Eastern Reliefs']
  }),
  withCovers({
    slug: 'national-gallery-of-art',
    name: 'National Gallery of Art',
    country: 'United States',
    city: 'Washington, D.C.',
    estYear: 1937,
    portalUrl: 'https://www.nga.gov/artworks',
    shortDesc: 'The national art museum of the United States, preserving European Renaissance masters and American heritage.',
    fullDesc: 'Established by the US Congress in 1937 on the National Mall in Washington, D.C., the National Gallery of Art maintains one of the world’s finest open-access collections of paintings, sculpture, prints, and drawings.',
    fallbackHighlights: ['Italian Renaissance Panels', 'Dutch Golden Age Landscapes', 'French Impressionist Works', '18th–19th c. Sculpture']
  }),
  withCovers({
    slug: 'cleveland-museum-of-art',
    name: 'The Cleveland Museum of Art',
    country: 'United States',
    city: 'Cleveland',
    estYear: 1913,
    portalUrl: 'https://www.clevelandart.org/art/collection/search',
    shortDesc: 'Internationally celebrated for its open-access holdings of Asian art, medieval Europe, and classical antiquity.',
    fullDesc: 'Founded in 1913 in Wade Park, The Cleveland Museum of Art holds globally renowned collections of European Old Masters, Asian porcelain and bronze, medieval armor, and ancient Mediterranean sculpture.',
    fallbackHighlights: ['Medieval Reliquaries', 'East Asian Ceramics', 'European Portraits', 'Classical Bronzes']
  }),
  withCovers({
    slug: 'j-paul-getty-museum',
    name: 'J. Paul Getty Museum',
    country: 'United States',
    city: 'Los Angeles',
    estYear: 1954,
    portalUrl: 'https://www.getty.edu/art/collection/',
    shortDesc: 'World-renowned collection of Greek, Roman, and Etruscan antiquities, illuminated manuscripts, and European paintings.',
    fullDesc: 'Displayed across the Getty Center and the Getty Villa in Los Angeles, the museum’s permanent collection preserves ancient Mediterranean bronzes and marbles, illuminated manuscripts, French decorative arts, and European masterworks.',
    fallbackHighlights: ['Greek & Roman Marbles', 'Illuminated Manuscripts', 'French Decorative Arts', 'European Paintings']
  }),
  withCovers({
    slug: 'minneapolis-institute-of-art',
    name: 'Minneapolis Institute of Art (Mia)',
    country: 'United States',
    city: 'Minneapolis',
    estYear: 1883,
    portalUrl: 'https://collections.artsmia.org/',
    shortDesc: 'Encyclopedic fine arts institution famous for ancient Chinese bronzes, Japanese screens, and European Old Masters.',
    fullDesc: 'Founded in 1883, the Minneapolis Institute of Art holds over 90,000 artworks spanning 5,000 years, featuring Rembrandt’s Lucretia, Shang dynasty ritual bronzes, and Edo-period Japanese screens.',
    fallbackHighlights: ['Lucretia by Rembrandt', 'Shang Ritual Bronzes', 'Edo Folding Screens', 'African & Oceanic Carvings']
  }),
  withCovers({
    slug: 'smithsonian-asian-art',
    name: 'Smithsonian National Museum of Asian Art',
    country: 'United States',
    city: 'Washington, D.C.',
    estYear: 1923,
    portalUrl: 'https://asia.si.edu/explore-art-collection/',
    shortDesc: 'The Freer Gallery of Art and Arthur M. Sackler Gallery, premier global center for Asian and Islamic heritage.',
    fullDesc: 'Opened on the National Mall in 1923, the Freer and Sackler Galleries preserve priceless Chinese jades and ceramics, Japanese screens, Persian manuscripts, and ancient Near Eastern metalwork.',
    fallbackHighlights: ['Chinese Ritual Jades', 'Persian Illuminated Folios', 'Japanese Ink Scrolls', 'Ancient Near Eastern Silver']
  }),
  withCovers({
    slug: 'smithsonian-american-art',
    name: 'Smithsonian American Art Museum',
    country: 'United States',
    city: 'Washington, D.C.',
    estYear: 1829,
    portalUrl: 'https://americanart.si.edu/art/browse',
    shortDesc: 'The nation’s oldest federal art collection, chronicling American painting, sculpture, and folk art before 1920.',
    fullDesc: 'Tracing its origins to 1829, the Smithsonian American Art Museum preserves Hudson River School landscapes, colonial portraiture, Gilded Age sculpture, and early 20th-century prints.',
    fallbackHighlights: ['Hudson River Landscapes', 'Colonial Portraiture', '19th c. Marble Sculpture', 'Early American Miniatures']
  }),
  withCovers({
    slug: 'cooper-hewitt-smithsonian',
    name: 'Cooper Hewitt, Smithsonian Design Museum',
    country: 'United States',
    city: 'New York',
    estYear: 1897,
    portalUrl: 'https://collection.cooperhewitt.org/',
    shortDesc: 'Housed in the historic Andrew Carnegie Mansion, preserving centuries of drawings, textiles, and metalwork.',
    fullDesc: 'Founded in 1897 by the Hewitt sisters in New York, Cooper Hewitt holds centuries of architectural drawings, Renaissance textiles, silverwork, ceramics, and historic wallpapers.',
    fallbackHighlights: ['Architectural Drawings', 'Renaissance Textiles', 'Historic Metalwork', 'Porcelain & Glass']
  }),
  withCovers({
    slug: 'smithsonian-american-history',
    name: 'Smithsonian National Museum of American History',
    country: 'United States',
    city: 'Washington, D.C.',
    estYear: 1964,
    portalUrl: 'https://americanhistory.si.edu/collections',
    shortDesc: 'Guardian of American civic, military, scientific, and cultural artifacts from colonial times through 1920.',
    fullDesc: 'Preserving historic battle flags, early patents, historical coins, Revolutionary textiles, and 19th-century instruments, the National Museum of American History documents the material story of the United States.',
    fallbackHighlights: ['Revolutionary War Flags', '19th c. Patent Models', 'Historic Numismatics', 'Early Scientific Instruments']
  }),

  // United Kingdom (3 museums)
  withCovers({
    slug: 'victoria-and-albert-museum',
    name: 'Victoria and Albert Museum (V&A)',
    country: 'United Kingdom',
    city: 'London',
    estYear: 1852,
    portalUrl: 'https://collections.vam.ac.uk/',
    shortDesc: 'The world’s leading museum of art and design, housing 5,000 years of sculpture, textiles, ceramics, and jewels.',
    fullDesc: 'Founded in 1852 in South Kensington, London, the V&A preserves Renaissance marble reliefs, Persian carpets, medieval liturgical metalwork, Japanese netsuke, and European decorative masterworks.',
    fallbackHighlights: ['Renaissance Sculpture', 'Historical Textiles', 'Liturgical Metalwork', 'Ceramic Masterpieces']
  }),
  withCovers({
    slug: 'national-gallery-london',
    name: 'The National Gallery',
    country: 'United Kingdom',
    city: 'London',
    estYear: 1824,
    portalUrl: 'https://www.nationalgallery.org.uk/paintings/explore-the-collection',
    shortDesc: 'London’s premier art museum on Trafalgar Square, telling the story of European painting from 1250 to 1900.',
    fullDesc: 'Established in 1824, The National Gallery houses over 2,300 Western European paintings by Leonardo da Vinci, Jan van Eyck, Rembrandt, Turner, and Vincent van Gogh.',
    fallbackHighlights: ['Sunflowers (Van Gogh)', 'The Arnolfini Portrait', 'Renaissance Altarpieces', 'Dutch Seascapes']
  }),
  withCovers({
    slug: 'fitzwilliam-museum',
    name: 'The Fitzwilliam Museum',
    country: 'United Kingdom',
    city: 'Cambridge',
    estYear: 1816,
    portalUrl: 'https://fitzmuseum.cam.ac.uk/explore-our-collection',
    shortDesc: 'The art and antiquities museum of the University of Cambridge, renowned for illuminated manuscripts and coins.',
    fullDesc: 'Founded in 1816 through the bequest of Viscount Fitzwilliam, Cambridge’s flagship museum preserves medieval illuminated manuscripts, ancient Egyptian sarcophagi, classical Greek vases, and European Old Masters.',
    fallbackHighlights: ['Illuminated Manuscripts', 'Egyptian Antiquities', 'Greek Red-Figure Vases', 'Medieval Coins']
  }),

  // France (1 museum)
  withCovers({
    slug: 'louvre-museum',
    name: 'Musée du Louvre',
    country: 'France',
    city: 'Paris',
    estYear: 1793,
    portalUrl: 'https://collections.louvre.fr/en/',
    shortDesc: 'The historic royal palace on the Seine housing classical antiquities, Islamic art, and European masterpieces.',
    fullDesc: 'Opened to the public in 1793 inside the Louvre Palace, the Musée du Louvre showcases iconic works spanning ancient Mesopotamia, Pharaonic Egypt, Classical Greece, and Renaissance Italy and France.',
    fallbackHighlights: ['Classical Marble Sculpture', 'Egyptian Royal Relics', 'French & Italian Paintings', 'Near Eastern Antiquities']
  }),

  // Netherlands (1 museum)
  withCovers({
    slug: 'rijksmuseum',
    name: 'Rijksmuseum',
    country: 'Netherlands',
    city: 'Amsterdam',
    estYear: 1800,
    portalUrl: 'https://www.rijksmuseum.nl/en/collection',
    shortDesc: 'The national museum of the Netherlands, dedicated to Dutch Golden Age painting, Delftware, and maritime history.',
    fullDesc: 'Founded in 1800 and housed in Pierre Cuypers’ neo-Gothic palace on Museumplein, the Rijksmuseum holds masterpieces by Rembrandt, Vermeer, Frans Hals, and Jan Steen alongside historic Asian trade porcelain.',
    fallbackHighlights: ['Dutch Golden Age Canvas', 'Delft Blue Ceramics', 'Maritime Relics', '17th c. Silverwork']
  }),

  // Denmark (1 museum)
  withCovers({
    slug: 'statens-museum-for-kunst',
    name: 'Statens Museum for Kunst (National Gallery of Denmark)',
    country: 'Denmark',
    city: 'Copenhagen',
    estYear: 1896,
    portalUrl: 'https://open.smk.dk/',
    shortDesc: 'Denmark’s national gallery, holding seven centuries of European and Nordic painting, sculpture, and royal art.',
    fullDesc: 'Descending from the royal art chambers of Danish monarchs, SMK in Copenhagen holds extensive collections of Dutch and Flemish Old Masters, Danish Golden Age paintings, and classical sculpture.',
    fallbackHighlights: ['Nordic Golden Age', 'Flemish Old Masters', 'Royal Print Room', 'European Bronze Sculpture']
  }),

  // Germany (6 museums)
  withCovers({
    slug: 'pergamon-museum',
    name: 'Pergamon Museum — Ancient Near East & Antiquities',
    country: 'Germany',
    city: 'Berlin',
    estYear: 1910,
    portalUrl: 'https://smb.museum-digital.de/',
    shortDesc: 'Monumental Museum Island institution uniting the Vorderasiatisches Museum and Antikensammlung.',
    fullDesc: 'Located on Berlin’s UNESCO Museum Island, the Pergamon collections preserve Mesopotamian cylinder seals, Babylonian glazed reliefs, Hellenistic marble friezes, and Roman architectural fragments.',
    fallbackHighlights: ['Mesopotamian Cylinder Seals', 'Hellenistic Marbles', 'Assyrian Stone Reliefs', 'Classical Terracottas']
  }),
  withCovers({
    slug: 'neues-museum-berlin',
    name: 'Neues Museum — Egyptian Museum Berlin',
    country: 'Germany',
    city: 'Berlin',
    estYear: 1855,
    portalUrl: 'https://smb.museum-digital.de/',
    shortDesc: 'Museum Island home of the Ägyptisches Museum und Papyrussammlung, spanning four millennia along the Nile.',
    fullDesc: 'Housed in the restored Neues Museum in Berlin, the Egyptian Museum and Papyrus Collection safeguards Amarna-period royal portraits, Old Kingdom reliefs, stone stelae, ushabtis, and funerary papyri.',
    fallbackHighlights: ['Amarna Royal Portraits', 'Funerary Stelae', 'Hieratic Papyri', 'Bronze Deities']
  }),
  withCovers({
    slug: 'bode-museum-berlin',
    name: 'Bode-Museum — Sculpture & Byzantine Art',
    country: 'Germany',
    city: 'Berlin',
    estYear: 1904,
    portalUrl: 'https://smb.museum-digital.de/',
    shortDesc: 'Grand neo-Baroque palace at the tip of Museum Island housing European sculpture and Late Antique icons.',
    fullDesc: 'Opened in 1904 as the Kaiser-Friedrich-Museum, the Bode-Museum preserves Early Christian ivory carvings, Byzantine mosaics, Gothic limewood figures, and Italian Renaissance bronzes.',
    fallbackHighlights: ['Byzantine Ivory Carvings', 'Gothic Wood Sculpture', 'Renaissance Bronzes', 'Early Christian Icons']
  }),
  withCovers({
    slug: 'gemaeldegalerie-berlin',
    name: 'Gemäldegalerie Berlin',
    country: 'Germany',
    city: 'Berlin',
    estYear: 1830,
    portalUrl: 'https://smb.museum-digital.de/',
    shortDesc: 'One of the world’s foremost collections of European Old Master paintings from the 13th to 18th centuries.',
    fullDesc: 'Founded in 1830, Berlin’s Gemäldegalerie exhibits landmark panel and canvas paintings by Albrecht Dürer, Lucas Cranach, Jan van Eyck, Rembrandt, Vermeer, Caravaggio, and Botticelli.',
    fallbackHighlights: ['German Renaissance Panels', 'Netherlandish Masters', 'Italian Baroque Canvas', 'Dutch Portraiture']
  }),
  withCovers({
    slug: 'muenzkabinett-berlin',
    name: 'Münzkabinett Berlin (Numismatic Cabinet)',
    country: 'Germany',
    city: 'Berlin',
    estYear: 1868,
    portalUrl: 'https://smb.museum-digital.de/',
    shortDesc: 'One of the oldest and largest numismatic collections on Earth, tracing monetary history from 7th c. BCE.',
    fullDesc: 'Originating from the 16th-century Brandenburg-Prussian electoral cabinet, Berlin’s Münzkabinett houses ancient Greek silver tetradrachms, Roman imperial aurei, Islamic dinars, and Renaissance portrait medals.',
    fallbackHighlights: ['Greek Silver Tetradrachms', 'Roman Imperial Aurei', 'Medieval Bracteates', 'Renaissance Medals']
  }),
  withCovers({
    slug: 'museum-fuer-asiatische-kunst',
    name: 'Museum für Asiatische Kunst (Berlin)',
    country: 'Germany',
    city: 'Berlin',
    estYear: 1906,
    portalUrl: 'https://smb.museum-digital.de/',
    shortDesc: 'Historic German national collection of Silk Road murals, East Asian ceramics, lacquerware, and bronzes.',
    fullDesc: 'Tracing its foundation to 1906, the Asian Art Museum in Berlin holds rare Central Asian Buddhist wall paintings, Tang and Ming ceramics, Japanese woodblock prints, and Himalayan bronzes.',
    fallbackHighlights: ['Silk Road Buddhist Art', 'Chinese Imperial Ceramics', 'Japanese Woodblock Prints', 'Carved Lacquerware']
  }),

  // Austria (1 museum)
  withCovers({
    slug: 'kunsthistorisches-museum',
    name: 'Kunsthistorisches Museum Wien',
    country: 'Austria',
    city: 'Vienna',
    estYear: 1891,
    portalUrl: 'https://www.khm.at/en/research/collections',
    shortDesc: 'Vienna’s imperial fine arts palace, home to the world’s largest Bruegel holdings and the Habsburg Kunstkammer.',
    fullDesc: 'Commissioned by Emperor Franz Joseph I and opened in 1891, the Kunsthistorisches Museum preserves Renaissance goldsmithing, classical Roman cameos, and master paintings collected over centuries by the House of Habsburg.',
    fallbackHighlights: ['Habsburg Imperial Paintings', 'Kunstkammer Goldsmithing', 'Classical Roman Cameos', 'Northern Renaissance Works']
  }),

  // Greece (1 museum)
  withCovers({
    slug: 'national-archaeological-museum-athens',
    name: 'National Archaeological Museum, Athens',
    country: 'Greece',
    city: 'Athens',
    estYear: 1829,
    portalUrl: 'https://www.namuseum.gr/en/collections/',
    shortDesc: 'Greece’s largest archaeological museum, guardian of Mycenaean royal gold and classical Greek bronzes.',
    fullDesc: 'Founded in 1829, the National Archaeological Museum in Athens preserves iconic treasures from Neolithic Greece, Cycladic marble figurines, Mycenae’s Grave Circle A, the Antikythera Mechanism, and classical Attic sculpture.',
    fallbackHighlights: ['Mask of Agamemnon', 'Vapheio Gold Cups', 'Cycladic Marble Figures', 'Hellenistic Bronzes']
  }),

  // Japan (4 museums)
  withCovers({
    slug: 'tokyo-national-museum',
    name: 'Tokyo National Museum',
    country: 'Japan',
    city: 'Tokyo',
    estYear: 1872,
    portalUrl: 'https://colbase.nich.go.jp/organizations/1',
    shortDesc: 'Japan’s oldest and largest national museum, steward of over 100 designated National Treasures.',
    fullDesc: 'Established in 1872 in Tokyo’s Ueno Park, the Tokyo National Museum safeguards Jōmon pottery, Haniwa funerary figures, samurai swords and armor, Kano-school folding screens, and ukiyo-e woodblock prints.',
    fallbackHighlights: ['Japanese Swords & Armor', 'Kano Folding Screens', 'Ukiyo-e Prints', 'Haniwa Terracotta']
  }),
  withCovers({
    slug: 'kyoto-national-museum',
    name: 'Kyoto National Museum',
    country: 'Japan',
    city: 'Kyoto',
    estYear: 1897,
    portalUrl: 'https://www.kyohaku.go.jp/eng/collection/',
    shortDesc: 'Imperial capital treasure house dedicated to pre-modern Japanese Buddhist art, calligraphy, and ceramics.',
    fullDesc: 'Opened in 1897 in Japan’s ancient capital, the Kyoto National Museum preserves sacred sutras, Heian and Kamakura wood sculptures, lacquerware, and tea-ceremony ceramics from Kyoto’s historic temples.',
    fallbackHighlights: ['Heian Buddhist Sutras', 'Kamakura Wood Sculpture', 'Maki-e Lacquerware', 'Kyoto Tea Ceramics']
  }),
  withCovers({
    slug: 'nara-national-museum',
    name: 'Nara National Museum',
    country: 'Japan',
    city: 'Nara',
    estYear: 1895,
    portalUrl: 'https://www.narahaku.go.jp/english/',
    shortDesc: 'Premier museum of Japanese Buddhist sculpture, temple metalwork, and ancient Silk Road ritual objects.',
    fullDesc: 'Located in Nara Park beside Todai-ji and Kasuga Taisha, the Nara National Museum houses Japan’s supreme holdings of early gilt-bronze bodhisattvas, temple bells, mandala paintings, and sacred relics.',
    fallbackHighlights: ['Asuka Gilt-Bronze Statues', 'Temple Ritual Metalwork', 'Buddhist Mandalas', 'Ancient Sutra Scrolls']
  }),
  withCovers({
    slug: 'kyushu-national-museum',
    name: 'Kyushu National Museum',
    country: 'Japan',
    city: 'Dazaifu',
    estYear: 2005,
    portalUrl: 'https://www.kyuhaku.jp/en/',
    shortDesc: 'Dedicated to the formation of Japanese culture through centuries of Asian maritime cultural exchange.',
    fullDesc: 'Set beside Dazaifu Tenmangu Shrine in Fukuoka Prefecture, Kyushu National Museum traces trade and cultural interchange across Japan, Korea, China, and Southeast Asia from prehistory through the Edo period.',
    fallbackHighlights: ['Maritime Trade Ceramics', 'Yayoi Bronze Weapons', 'Edo Screens', 'Asian Calligraphy']
  }),

  // Taiwan (1 museum)
  withCovers({
    slug: 'national-palace-museum',
    name: 'National Palace Museum',
    country: 'Taiwan',
    city: 'Taipei',
    estYear: 1925,
    portalUrl: 'https://theme.npm.edu.tw/opendata/',
    shortDesc: 'Guardian of nearly 700,000 imperial Chinese bronzes, jades, ceramics, calligraphy, and court paintings.',
    fullDesc: 'Tracing its imperial holdings from the Song, Yuan, Ming, and Qing courts, Taipei’s National Palace Museum preserves archaic Shang and Zhou ritual bronzes, Ru-ware imperial porcelain, jadeite carvings, and ink scrolls.',
    fallbackHighlights: ['Shang Ritual Bronzes', 'Song Imperial Porcelain', 'Qing Court Jades', 'Classical Calligraphy']
  }),

  // Singapore (1 museum)
  withCovers({
    slug: 'asian-civilisations-museum',
    name: 'Asian Civilisations Museum',
    country: 'Singapore',
    city: 'Singapore',
    estYear: 1997,
    portalUrl: 'https://www.roots.gov.sg/filter/collectionresearch?collection=Asian%20Civilisations%20Museum',
    shortDesc: 'Singapore’s flagship museum exploring the ancestral trade and artistic heritage of Asia.',
    fullDesc: 'Located along the Singapore River, the Asian Civilisations Museum exhibits Tang shipwreck ceramics, Javanese gold ornaments, Chinese export porcelain, and religious art from across maritime Asia.',
    fallbackHighlights: ['Maritime Trade Ceramics', 'Southeast Asian Gold', 'Peranakan Textiles', 'Buddhist Bronzes']
  }),

  // Qatar (1 museum)
  withCovers({
    slug: 'museum-of-islamic-art-doha',
    name: 'Museum of Islamic Art',
    country: 'Qatar',
    city: 'Doha',
    estYear: 2008,
    portalUrl: 'https://mia.org.qa/en/about-us/collection/highlights/',
    shortDesc: 'I. M. Pei’s waterfront architectural icon showcasing 1,400 years of masterworks from across the Islamic world.',
    fullDesc: 'Situated on Doha’s Corniche, the Museum of Islamic Art safeguards rare Mamluk enamelled mosque lamps, Abbasid lustreware, Safavid silk carpets, Ottoman armor, and illuminated Qur’an manuscripts.',
    fallbackHighlights: ['Ottoman Cavalry Armour', 'Mamluk Mosque Lamps', 'Safavid Silk Carpets', 'Carved Jade Vessels']
  }),

  // New Zealand (1 museum)
  withCovers({
    slug: 'te-papa-tongarewa',
    name: 'Museum of New Zealand Te Papa Tongarewa',
    country: 'New Zealand',
    city: 'Wellington',
    estYear: 1865,
    portalUrl: 'https://collections.tepapa.govt.nz/',
    shortDesc: 'New Zealand’s national museum, steward of Taonga Māori carvings, Pacific heritage, and colonial history.',
    fullDesc: 'Originating with the Colonial Museum in 1865, Te Papa Tongarewa preserves ancestral Taonga Māori pounamu ornaments, woven cloaks, Polynesian voyaging artifacts, and historical Pacific artworks.',
    fallbackHighlights: ['Taonga Māori Pounamu', 'Pacific Cultural Carvings', '19th c. Historical Relics', 'Polynesian Textiles']
  }),

  // Australia (1 museum)
  withCovers({
    slug: 'national-museum-of-australia',
    name: 'National Museum of Australia',
    country: 'Australia',
    city: 'Canberra',
    estYear: 1980,
    portalUrl: 'https://collectionsearch.nma.gov.au/',
    shortDesc: 'Australia’s premier institution for social history, colonial-era relics, and Indigenous cultural objects.',
    fullDesc: 'Located on Acton Peninsula in Canberra, the National Museum of Australia preserves colonial gold-rush regalia, 19th-century maritime and agricultural instruments, and historic First Nations artifacts.',
    fallbackHighlights: ['Gold-Rush Regalia', '19th c. Colonial Relics', 'Historic Medals & Silver', 'Maritime Instruments']
  })
];

export const COUNTRIES = [
  'All Countries',
  'United States',
  'United Kingdom',
  'France',
  'Netherlands',
  'Denmark',
  'Germany',
  'Austria',
  'Greece',
  'Japan',
  'Taiwan',
  'Singapore',
  'Qatar',
  'New Zealand',
  'Australia'
] as const;
