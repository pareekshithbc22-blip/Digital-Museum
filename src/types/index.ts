export type MuseumCategory = 
  | 'Paintings' 
  | 'Sculptures' 
  | 'Royal Jewels' 
  | 'Manuscripts' 
  | 'Weapons & Armor' 
  | 'Coins' 
  | 'Ancient Relics' 
  | 'Textiles';

export type MuseumEra = 
  | 'Ancient & Antiquity' 
  | 'Medieval' 
  | 'Renaissance & Early Modern' 
  | '18th–19th Century' 
  | '20th Century & Modern';

export interface Artifact {
  id: string;
  museumSlug: string;
  museumName: string;
  title: string;
  date: string; // Mandatory non-empty year/era
  era: MuseumEra;
  category: MuseumCategory;
  origin: string; // Mandatory
  discovery?: string;
  currentLocation: string;
  materialsDimensions: string;
  description: string;
  historicalStory: string;
  imageUrl: string; // Verified official museum image URL
  thumbnailUrl?: string; // Fast official thumbnail URL
  officialUrl?: string; // Official museum collection record URL
  wikipediaUrl?: string; // Legacy optional field
  isFlagship?: boolean;
}

export interface Museum {
  slug: string;
  name: string;
  country: string;
  city: string;
  estYear: number | string;
  shortDesc: string;
  fullDesc: string;
  coverImage: string;
  bannerImage: string;
  portalUrl?: string;
  totalArtifactsCount?: number;
  featuredTreasuresSummary: string[];
}
