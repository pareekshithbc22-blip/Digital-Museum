import { Museum } from '../types';

export const MUSEUMS: Museum[] = [
  // India (5 museums)
  {
    slug: 'national-museum-new-delhi',
    name: 'National Museum, New Delhi',
    country: 'India',
    city: 'New Delhi',
    estYear: 1949,
    shortDesc: 'India’s premier cultural institution holding over 200,000 works spanning 5,000 years of civilization.',
    fullDesc: 'Established in 1949 and inaugurated on Janpath in the heart of New Delhi, the National Museum houses priceless artifacts spanning the Indus Valley Civilization, Maurya, Shunga, Gupta periods, Tanjore paintings, and Mughal miniatures.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/a/ad/India_national_museum_01.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/a/ad/India_national_museum_01.jpg',
    featuredTreasuresSummary: ['Dancing Girl of Mohenjo-daro', 'Ashokan Edicts & Lion Capital', 'Nativity of Buddha Kushan Relief', 'Gilded Mughal Miniature Manuscripts']
  },
  {
    slug: 'indian-museum-kolkata',
    name: 'Indian Museum, Kolkata',
    country: 'India',
    city: 'Kolkata',
    estYear: 1814,
    shortDesc: 'The ninth oldest museum in the world and the oldest and largest museum in Asia.',
    fullDesc: 'Founded in 1814 by the Asiatic Society of Bengal, this grand neoclassical treasure house holds legendary collections of Gandhara art, Bharhut Buddhist railings, ancient Egyptian mummies, and sacred relics of Gautama Buddha.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/8/8c/Indian_Museum%2C_Courtyard%2C_Kolkata%2C_India.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/8/8c/Indian_Museum%2C_Courtyard%2C_Kolkata%2C_India.jpg',
    featuredTreasuresSummary: ['Bharhut Stupa Gateway & Railings', 'Ashoka Pillar Rampurva Bull Capital', 'Gandhara Standing Buddha', 'Egyptian Mummy of Ptolemaic Era']
  },
  {
    slug: 'salar-jung-museum',
    name: 'Salar Jung Museum, Hyderabad',
    country: 'India',
    city: 'Hyderabad',
    estYear: 1951,
    shortDesc: 'One of the world’s greatest one-man collections of royal European, Asian, and Middle Eastern treasures.',
    fullDesc: 'Situated on the southern bank of the Musi River in Hyderabad, the Salar Jung Museum was assembled by Nawab Mir Yousuf Ali Khan (Salar Jung III). It contains the legendary double-sided statue of Mephistopheles and Margaretta, the jade daggers of Mughal emperors, and an enchanting 19th-century musical clock.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/a/ac/Salar_Jung_Museum%2C_Hyderabad%2C_India.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/a/ac/Salar_Jung_Museum%2C_Hyderabad%2C_India.jpg',
    featuredTreasuresSummary: ['Veiled Rebecca (G.B. Benzoni 1876)', 'Double Statue: Mephistopheles & Margaretta', 'Nur Jahan Jade Dagger', 'English Musical Bracket Clock']
  },
  {
    slug: 'csmvs-mumbai',
    name: 'Chhatrapati Shivaji Maharaj Vastu Sangrahalaya (CSMVS)',
    country: 'India',
    city: 'Mumbai',
    estYear: 1922,
    shortDesc: 'Mumbai’s magnificent Indo-Saracenic museum holding historic sculpture, miniature paintings, and royal arms.',
    fullDesc: 'Designed by George Wittet in grand Indo-Saracenic style with influences of Golconda architecture, CSMVS holds exquisite terracotta from the Indus Valley, Amaravati sculptures, and pristine illuminated manuscripts.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/7/79/Chhatrapati_Shivaji_Maharaj_Vastu_Sangrahalaya.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/7/79/Chhatrapati_Shivaji_Maharaj_Vastu_Sangrahalaya.jpg',
    featuredTreasuresSummary: ['Elephanta Island Brahma Sculpture', 'Jahangir Royal Dagger', 'Bahmani Sultanate Silver Coins', 'Akbar Period Folios']
  },
  {
    slug: 'government-museum-chennai',
    name: 'Government Museum, Chennai',
    country: 'India',
    city: 'Chennai',
    estYear: 1851,
    shortDesc: 'World-renowned for the finest collection of Chola Dynasty bronze sculptures, including Nataraja.',
    fullDesc: 'Also known as the Madras Museum, it is India’s second oldest museum. Its Bronze Gallery is globally celebrated for casting the golden age of South Indian Chola bronze casting into history, led by the divine cosmic dancer Lord Nataraja.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/6/66/Madras_museum_theatre_in_October_2007.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/6/66/Madras_museum_theatre_in_October_2007.jpg',
    featuredTreasuresSummary: ['Chola Bronze Nataraja (11th c.)', 'Amaravati Buddhist Stupa Reliefs', 'Ardhanariswara Bronze', 'Pallava Stone Carvings']
  },

  // United Kingdom (5 museums)
  {
    slug: 'british-museum',
    name: 'British Museum',
    country: 'United Kingdom',
    city: 'London',
    estYear: 1753,
    shortDesc: 'A world museum dedicated to human history, art, and culture from its beginnings to the present day.',
    fullDesc: 'Its collection of eight million works is among the largest and most comprehensive in existence, illustrating the story of human culture from its beginnings to the present, housing the Rosetta Stone, Parthenon Sculptures, and Sutton Hoo.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/3/3a/British_Museum_from_NE_2.JPG',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/3/3a/British_Museum_from_NE_2.JPG',
    featuredTreasuresSummary: ['The Rosetta Stone (196 BCE)', 'Sutton Hoo Helmet', 'Cyrus Cylinder', 'The Parthenon Sculptures']
  },
  {
    slug: 'tower-of-london',
    name: 'Tower of London',
    country: 'United Kingdom',
    city: 'London',
    estYear: 1078,
    shortDesc: 'Her Majesty’s historic castle on the River Thames and guardian of the Crown Jewels of the United Kingdom.',
    fullDesc: 'Founded by William the Conqueror in 1078, the Tower has been a fortress, royal palace, and infamous prison. Today it guards the dazzling Crown Jewels, including the Imperial State Crown and the legendary Koh-i-Noor diamond.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/e/ec/Tower_of_London_from_the_Shard_%288515883950%29.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/e/ec/Tower_of_London_from_the_Shard_%288515883950%29.jpg',
    featuredTreasuresSummary: ['The Koh-i-Noor Diamond', 'The Imperial State Crown', 'Cullinan I & II Diamonds', 'Henry VIII’s Silvered Armor']
  },
  {
    slug: 'victoria-and-albert-museum',
    name: 'Victoria and Albert Museum (V&A)',
    country: 'United Kingdom',
    city: 'London',
    estYear: 1852,
    shortDesc: 'The world’s leading museum of art, design, and performance, housing 2.3 million objects.',
    fullDesc: 'Named in honour of Queen Victoria and Prince Albert, the V&A houses collections spanning 5,000 years of human creativity across Europe, North America, Asia, and North Africa, featuring Tipu Sultan’s Tiger and Raphael Cartoons.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/a/ae/Facade_of_the_Victoria_and_Albert_Museum%2C_London-14279991463.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/a/ae/Facade_of_the_Victoria_and_Albert_Museum%2C_London-14279991463.jpg',
    featuredTreasuresSummary: ['Tipu’s Tiger Mechanical Organ (1793)', 'The Raphael Cartoons', 'Ardabil Carpet (1539)', 'Great Bed of Ware']
  },
  {
    slug: 'national-gallery-london',
    name: 'National Gallery, London',
    country: 'United Kingdom',
    city: 'London',
    estYear: 1824,
    shortDesc: 'London’s premier art museum on Trafalgar Square, telling the story of European painting from 1250 to 1900.',
    fullDesc: 'Housing over 2,300 paintings from the mid-13th century to 1900, the National Gallery features works by Leonardo da Vinci, J.M.W. Turner, Vincent van Gogh, and Rembrandt van Rijn.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/f/f6/Galer%C3%ADa_Nacional%2C_Londres%2C_Inglaterra%2C_2014-08-07%2C_DD_036.JPG',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/f/f6/Galer%C3%ADa_Nacional%2C_Londres%2C_Inglaterra%2C_2014-08-07%2C_DD_036.JPG',
    featuredTreasuresSummary: ['Van Gogh Sunflowers', 'The Arnolfini Portrait', 'The Fighting Temeraire', 'The Virgin of the Rocks']
  },
  {
    slug: 'ashmolean-museum',
    name: 'Ashmolean Museum of Art and Archaeology',
    country: 'United Kingdom',
    city: 'Oxford',
    estYear: 1683,
    shortDesc: 'The University of Oxford’s museum of art and archaeology, the world’s first university museum.',
    fullDesc: 'Opened in 1683, the Ashmolean houses world-class collections of ancient Egyptian antiquities, Aegean and Minoan treasures, Anglo-Saxon relics such as the Alfred Jewel, and classical drawings by Michelangelo and Raphael.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/6/6d/Ashmolean_Museum_in_July_2014.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/6/6d/Ashmolean_Museum_in_July_2014.jpg',
    featuredTreasuresSummary: ['The Alfred Jewel (9th c.)', 'Minoan Arthur Evans Collection', 'Guy Fawkes Lantern', 'The Messiah Stradivarius']
  },

  // Egypt (2 museums)
  {
    slug: 'grand-egyptian-museum',
    name: 'Grand Egyptian Museum',
    country: 'Egypt',
    city: 'Giza',
    estYear: 2024,
    shortDesc: 'The largest archaeological museum complex in the world, overlooking the Pyramids of Giza.',
    fullDesc: 'Covering 500,000 square metres adjacent to the Giza Plateau, the Grand Egyptian Museum displays the complete King Tutankhamun collection for the first time in history alongside thousands of rare Pharaonic wonders.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/0/04/Grand_Egyptian_Museum_2025.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/0/04/Grand_Egyptian_Museum_2025.jpg',
    featuredTreasuresSummary: ['Gold Mask of Tutankhamun', 'Innermost Gold Coffin of Tutankhamun', 'Khufu Solar Ship', 'Colossus of Ramesses II']
  },
  {
    slug: 'egyptian-museum-cairo',
    name: 'Egyptian Museum, Cairo',
    country: 'Egypt',
    city: 'Cairo',
    estYear: 1902,
    shortDesc: 'The historic Tahrir Square museum containing over 120,000 ancient Egyptian antiquities.',
    fullDesc: 'Designed by Marcel Dourgnon and opened in 1902, the Museum of Egyptian Antiquities houses the monumental Narmer Palette, the statues of Khafre, and treasures from Tanis and the Old Kingdom.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/d/d1/Facade_of_the_Egyptian_Museum%2C_Tahrir_Square%2C_Cairo%2C_Egypt1.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/d/d1/Facade_of_the_Egyptian_Museum%2C_Tahrir_Square%2C_Cairo%2C_Egypt1.jpg',
    featuredTreasuresSummary: ['The Narmer Palette (3100 BCE)', 'Diorite Statue of Khafre', 'Statue of Rahotep and Nofret', 'Gold Mask of Psusennes I']
  },

  // France (2 museums)
  {
    slug: 'louvre-museum',
    name: 'Louvre Museum',
    country: 'France',
    city: 'Paris',
    estYear: 1793,
    shortDesc: 'The world’s most visited museum and a historic monument in Paris housing the Mona Lisa.',
    fullDesc: 'Originally a 12th-century fortress and royal palace, the Musée du Louvre opened to the public in 1793 during the French Revolution. It showcases masterworks from ancient civilizations up to the mid-19th century.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/6/66/Louvre_Museum_Wikimedia_Commons.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/6/66/Louvre_Museum_Wikimedia_Commons.jpg',
    featuredTreasuresSummary: ['Mona Lisa by Leonardo da Vinci', 'Winged Victory of Samothrace', 'Venus de Milo', 'Code of Hammurabi']
  },
  {
    slug: 'musee-d-orsay',
    name: 'Musée d’Orsay',
    country: 'France',
    city: 'Paris',
    estYear: 1986,
    shortDesc: 'Housed in a grand Beaux-Arts railway station, home to the largest collection of Impressionist masterpieces.',
    fullDesc: 'Located on the left bank of the Seine, Musée d’Orsay holds mainly French art dating from 1848 to 1914, including masterworks by Monet, Manet, Degas, Renoir, Cézanne, Gauguin, and Van Gogh.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/7/7c/Mus%C3%A9e_d%27Orsay%2C_North-West_view%2C_Paris_7e_140402.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/7/7c/Mus%C3%A9e_d%27Orsay%2C_North-West_view%2C_Paris_7e_140402.jpg',
    featuredTreasuresSummary: ['Van Gogh Starry Night Over the Rhône', 'Monet Blue Water Lilies', 'Manet Olympia', 'Rodin The Thinker (Bronze)']
  },

  // Italy (3 museums)
  {
    slug: 'uffizi-gallery',
    name: 'Uffizi Gallery',
    country: 'Italy',
    city: 'Florence',
    estYear: 1581,
    shortDesc: 'The cradle of the Italian Renaissance, holding Botticelli’s Birth of Venus and Michelangelo’s Doni Tondo.',
    fullDesc: 'Designed by Giorgio Vasari in 1560 for Cosimo I de’ Medici, the Uffizi Gallery displays the greatest collection of Italian Renaissance paintings, including masterpieces by Giotto, Botticelli, Leonardo, Raphael, and Caravaggio.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/d/d7/Florence%2C_Italy_-_panoramio_%28125%29.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/d/d7/Florence%2C_Italy_-_panoramio_%28125%29.jpg',
    featuredTreasuresSummary: ['The Birth of Venus (Botticelli 1485)', 'Primavera (Botticelli)', 'Annunciation (Leonardo da Vinci)', 'Medusa (Caravaggio)']
  },
  {
    slug: 'vatican-museums',
    name: 'Vatican Museums',
    country: 'Italy',
    city: 'Vatican City / Rome',
    estYear: 1506,
    shortDesc: 'The public art museums of Vatican City showcasing immense papal art collections and the Sistine Chapel.',
    fullDesc: 'Founded by Pope Julius II in the early 16th century, the Vatican Museums trace human creativity through classical Roman sculptures, the Raphael Rooms, and Michelangelo’s ceiling in the Sistine Chapel.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/f/f8/Vatican_Museums_entrance_2016.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/f/f8/Vatican_Museums_entrance_2016.jpg',
    featuredTreasuresSummary: ['The Sistine Chapel Ceiling', 'The School of Athens (Raphael)', 'Laocoön and His Sons', 'Apollo Belvedere']
  },
  {
    slug: 'capitoline-museums',
    name: 'Capitoline Museums',
    country: 'Italy',
    city: 'Rome',
    estYear: 1471,
    shortDesc: 'Considered the world’s oldest public museum, founded when Pope Sixtus IV donated bronze sculptures.',
    fullDesc: 'Perched on the Capitoline Hill in Rome, its history dates back to 1471. It holds the bronze She-Wolf suckling Romulus and Remus, the equestrian statue of Marcus Aurelius, and colossal Hellenistic marble heads.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/3/34/0_Cordonata_-_Dioscuri_-_Palazzo_Senatorio.JPG',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/3/34/0_Cordonata_-_Dioscuri_-_Palazzo_Senatorio.JPG',
    featuredTreasuresSummary: ['Capitoline Wolf Bronze', 'Equestrian Statue of Marcus Aurelius', 'The Dying Gaul', 'Colossus of Constantine']
  },

  // Spain (1 museum)
  {
    slug: 'museo-del-prado',
    name: 'Museo del Prado',
    country: 'Spain',
    city: 'Madrid',
    estYear: 1819,
    shortDesc: 'The national art museum of Spain, holding the world’s finest collection of European paintings.',
    fullDesc: 'Designed by Juan de Villanueva and opened in 1819, the Prado is universally renowned for the royal collections of the Spanish Crown, housing supreme masterpieces by Diego Velázquez, Francisco Goya, El Greco, Titian, and Hieronymus Bosch.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/6/68/Museo_del_Prado_2016_%2825185969599%29.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/6/68/Museo_del_Prado_2016_%2825185969599%29.jpg',
    featuredTreasuresSummary: ['Las Meninas (Diego Velázquez)', 'The Garden of Earthly Delights (Hieronymus Bosch)', 'The Third of May 1808 (Francisco Goya)', 'The Nobleman with his Hand on his Chest (El Greco)']
  },

  // Netherlands (1 museum)
  {
    slug: 'rijksmuseum',
    name: 'Rijksmuseum, Amsterdam',
    country: 'Netherlands',
    city: 'Amsterdam',
    estYear: 1800,
    shortDesc: 'The national museum of the Netherlands, dedicated to 800 years of Dutch history and Golden Age art.',
    fullDesc: 'Designed by Pierre Cuypers and opened on Museum Square in 1885, the Rijksmuseum houses more than 1 million objects, centered upon Rembrandt van Rijn’s The Night Watch, Johannes Vermeer’s The Milkmaid, and magnificent Delftware.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/8/80/South_facade_of_the_Rijksmuseum_Amsterdam_%28DSCF0528%29.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/8/80/South_facade_of_the_Rijksmuseum_Amsterdam_%28DSCF0528%29.jpg',
    featuredTreasuresSummary: ['The Night Watch (Rembrandt 1642)', 'The Milkmaid (Johannes Vermeer)', 'The Jewish Bride (Rembrandt)', 'Delft Blue Flower Pyramid']
  },

  // Germany (1 museum)
  {
    slug: 'pergamon-museum',
    name: 'Pergamon Museum',
    country: 'Germany',
    city: 'Berlin',
    estYear: 1910,
    shortDesc: 'Monumental architectural museum on Berlin’s Museum Island, housing iconic ancient wonders.',
    fullDesc: 'Located on Museum Island in Berlin, the Pergamon Museum is celebrated worldwide for its colossal architectural reconstructions of ancient classical and near-eastern monuments, including the Pergamon Altar, Market Gate of Miletus, and the Ishtar Gate of Babylon.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/4/46/Pergamonmuseum_Front.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/4/46/Pergamonmuseum_Front.jpg',
    featuredTreasuresSummary: ['The Ishtar Gate of Babylon (575 BCE)', 'The Pergamon Altar Frieze', 'Market Gate of Miletus', 'Mshatta Facade']
  },

  // Austria (1 museum)
  {
    slug: 'kunsthistorisches-museum',
    name: 'Kunsthistorisches Museum, Vienna',
    country: 'Austria',
    city: 'Vienna',
    estYear: 1891,
    shortDesc: 'The imperial Habsburg fine arts palace housing the world’s largest Bruegel collection.',
    fullDesc: 'Commissioned by Emperor Franz Joseph I on Vienna’s Ringstraße, the Museum of Fine Arts houses the accumulated art treasures of the House of Habsburg, including Pieter Bruegel the Elder’s Tower of Babel and Benvenuto Cellini’s golden Saliera.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/0/04/Kunsthistorisches_Museum_entrance.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/0/04/Kunsthistorisches_Museum_entrance.jpg',
    featuredTreasuresSummary: ['The Tower of Babel (Pieter Bruegel 1563)', 'Cellini Salt Cellar (Saliera)', 'Hunters in the Snow', 'Infanta Margarita Teresa in Blue (Velázquez)']
  },

  // United States (3 museums)
  {
    slug: 'the-metropolitan-museum-of-art',
    name: 'The Metropolitan Museum of Art (The Met)',
    country: 'United States',
    city: 'New York',
    estYear: 1870,
    shortDesc: 'The largest art museum in the Americas, presenting over 5,000 years of art from every corner of the world.',
    fullDesc: 'Located on the eastern edge of Central Park in New York City, The Met’s collection spans Egyptian temples (The Temple of Dendur), American decorative arts, European masters, Asian porcelain, and medieval armor.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Metropolitan_Museum_of_Art_%28The_Met%29_-_Central_Park%2C_NYC.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Metropolitan_Museum_of_Art_%28The_Met%29_-_Central_Park%2C_NYC.jpg',
    featuredTreasuresSummary: ['The Temple of Dendur (15 BCE)', 'Washington Crossing the Delaware', 'Self-Portrait with a Straw Hat (Van Gogh)', 'Henry II Parade Armor']
  },
  {
    slug: 'national-gallery-of-art-dc',
    name: 'National Gallery of Art',
    country: 'United States',
    city: 'Washington D.C.',
    estYear: 1937,
    shortDesc: 'The national art museum of the US, home to the only Leonardo da Vinci painting in the Americas.',
    fullDesc: 'Founded by Andrew W. Mellon and established by the US Congress, the museum’s West and East Buildings exhibit masterpieces from the Byzantine era to contemporary art, including Ginevra de’ Benci by Leonardo da Vinci.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/2/2a/National_Gallery_of_Art_-_2026_%2855255088792%29.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/2/2a/National_Gallery_of_Art_-_2026_%2855255088792%29.jpg',
    featuredTreasuresSummary: ['Ginevra de’ Benci (Leonardo da Vinci)', 'Alba Madonna (Raphael)', 'Woman with a Balance (Vermeer)', 'Gothic Masterpiece Reliquaries']
  },
  {
    slug: 'cleveland-museum-of-art',
    name: 'The Cleveland Museum of Art',
    country: 'United States',
    city: 'Cleveland',
    estYear: 1913,
    shortDesc: 'World-renowned museum recognized for its exceptional Asian, Medieval European, and Islamic antiquities.',
    fullDesc: 'Renowned for its public trust mission, The Cleveland Museum of Art holds globally significant holdings of Asian art, medieval armor, classical Greek and Roman marbles, and pre-Columbian gold treasures.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/1/1a/West_Wing_-_Cleveland_Museum_of_Art_%2828432028946%29.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/1/1a/West_Wing_-_Cleveland_Museum_of_Art_%2828432028946%29.jpg',
    featuredTreasuresSummary: ['Nataraja Chola Bronze', 'Medieval Guelph Treasure Reliquary', 'Caravaggio The Crucifixion of Saint Andrew', 'Bronze Apollo the Python-Slayer']
  },

  // Greece (2 museums)
  {
    slug: 'acropolis-museum',
    name: 'Acropolis Museum',
    country: 'Greece',
    city: 'Athens',
    estYear: 2009,
    shortDesc: 'An architectural jewel at the foot of the Acropolis dedicated to the findings of the Sacred Rock.',
    fullDesc: 'Designed by Bernard Tschumi, the museum houses every artifact found on the rock and surrounding slopes of the Acropolis, from the Greek Bronze Age to Roman and Byzantine Greece, including the original Caryatids.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/2/22/New_Acropolis_Museum_building_in_Athens%2C_Greece.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/2/22/New_Acropolis_Museum_building_in_Athens%2C_Greece.jpg',
    featuredTreasuresSummary: ['The Caryatids of Erechtheion', 'Parthenon Frieze Slabs', 'Kritios Boy (480 BCE)', 'Moschophoros (Calf-Bearer)']
  },
  {
    slug: 'national-archaeological-museum-athens',
    name: 'National Archaeological Museum, Athens',
    country: 'Greece',
    city: 'Athens',
    estYear: 1829,
    shortDesc: 'The largest archaeological museum in Greece and one of the most important museums in the world for ancient art.',
    fullDesc: 'Its rich collections contain more than 11,000 exhibits representing all civilizations that flourished in Greece from prehistoric times to late antiquity, including the Gold Mask of Agamemnon and the Antikythera Mechanism.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Arch%C3%A4ologisches_Nationalmuseum_Athen.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Arch%C3%A4ologisches_Nationalmuseum_Athen.jpg',
    featuredTreasuresSummary: ['Mask of Agamemnon (1550 BCE)', 'The Antikythera Mechanism', 'Bronze God of Artemision (Zeus/Poseidon)', 'Jockey of Artemision']
  },

  // China (2 museums)
  {
    slug: 'palace-museum-beijing',
    name: 'Palace Museum (Forbidden City)',
    country: 'China',
    city: 'Beijing',
    estYear: 1925,
    shortDesc: 'The imperial palace of the Ming and Qing dynasties, holding over 1.8 million imperial treasures.',
    fullDesc: 'Housed in the Forbidden City, the heart of Beijing, the Palace Museum holds the world’s largest collection of ancient Chinese ceramics, calligraphy, jade carvings, imperial clocks, and silk robes.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/6/67/Hall_of_Supreme_Harmony.JPG',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/6/67/Hall_of_Supreme_Harmony.JPG',
    featuredTreasuresSummary: ['Along the River During Qingming Festival', 'Imperial Jadeite Cabbage', 'Qianlong Emperor Imperial Seal', 'Gold Dragon Robe of Ming Dynasty']
  },
  {
    slug: 'national-museum-of-china',
    name: 'National Museum of China',
    country: 'China',
    city: 'Beijing',
    estYear: 2003,
    shortDesc: 'One of the largest museums in the world, chronicling Chinese history from Yuanmou Man to the modern era.',
    fullDesc: 'Flanking Tiananmen Square in Beijing, this museum preserves over 1.4 million items highlighting the bronze culture of Shang and Zhou, Han dynasty jade burial suits, and Tang sancai ceramics.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/0/08/62684-Beijing-Tiananmen-Square_%2828609003992%29.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/0/08/62684-Beijing-Tiananmen-Square_%2828609003992%29.jpg',
    featuredTreasuresSummary: ['Houmuwu Ding Bronze Cauldron (1300 BCE)', 'Jade Burial Suit sewn with Gold Wire', 'Tang Dynasty Sancai Camel', 'Eagle-shaped Pottery Ding']
  },

  // Japan (2 museums)
  {
    slug: 'tokyo-national-museum',
    name: 'Tokyo National Museum',
    country: 'Japan',
    city: 'Tokyo',
    estYear: 1872,
    shortDesc: 'The oldest and largest art museum in Japan, preserving 120,000 cultural properties including National Treasures.',
    fullDesc: 'Located in Ueno Park, Tokyo, it collects and preserves comprehensive Japanese art and archaeological artifacts from ancient Jomon pottery and samurai swords to ukiyo-e woodblock prints and Buddhist statuary.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Tokyo_National_Museum%2C_Honkan_2010.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Tokyo_National_Museum%2C_Honkan_2010.jpg',
    featuredTreasuresSummary: ['National Treasure Katana Mikazuki Munechika', 'Haniwa Warrior in Armor', 'Pine Trees folding screens (Hasegawa Tohaku)', 'The Great Wave at Kanagawa print']
  },
  {
    slug: 'kyoto-national-museum',
    name: 'Kyoto National Museum',
    country: 'Japan',
    city: 'Kyoto',
    estYear: 1897,
    shortDesc: 'Premier cultural center in Japan’s historic capital focusing on pre-modern Japanese art and temple treasures.',
    fullDesc: 'Established in the Meiji period, the Kyoto National Museum preserves invaluable Buddhist sculptures, lacquerware, handscrolls, and calligraphy deposited by Kyoto’s historic Shinto shrines and Zen temples.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/c/ca/260214_Kyoto_National_Museum_Kyoto_Japan04bs4.jpg',
    bannerImage: 'https://upload.wikimedia.org/wikipedia/commons/c/ca/260214_Kyoto_National_Museum_Kyoto_Japan04bs4.jpg',
    featuredTreasuresSummary: ['Wind God and Thunder God Screens (Tawaraya Sotatsu)', 'Heike Nokyo Sacred Sutras', 'Kamakura Period Dainichi Nyorai Bronze', 'Gilded Maki-e Lacquer Box']
  }
];

export const COUNTRIES = [
  'All Countries',
  'India',
  'United Kingdom',
  'Egypt',
  'France',
  'Italy',
  'Spain',
  'Netherlands',
  'Germany',
  'Austria',
  'United States',
  'Greece',
  'China',
  'Japan'
] as const;
