import { MUSEUMS } from '../data/museums';
import { Museum, Artifact } from '../types';
import artifactsSummary from '../data/artifactsSummary.json';

// In-memory cache for loaded museum artifacts
const artifactCache: Record<string, Artifact[]> = {};

// Frontend sanitizer helper to guarantee zero raw HTML or encoded entities ever display
export function sanitizeFrontendText(raw: string | undefined): string {
  if (!raw) return '';
  let str = String(raw);
  str = str.replace(/<\s*(?:br|p|\/p|div|\/div)\s*\/?>/gi, ' ');
  str = str.replace(/<[^>]*>/g, '');
  str = str.replace(/<.*$/g, '');
  str = str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16)));
  str = str.replace(/_/g, ' ');
  return str.replace(/\s+/g, ' ').trim();
}

// Get fast official thumbnail URL
export function getArtifactThumbnail(artifact: Artifact): string {
  if (artifact.thumbnailUrl) return artifact.thumbnailUrl;
  const url = artifact.imageUrl || '';
  if (url.includes('framemark.vam.ac.uk')) {
    return url.replace('!800,800', '!500,500');
  }
  if (url.includes('api.nga.gov/iiif')) {
    return url.replace('!800,800', '!450,450');
  }
  if (url.includes('iiif.micr.io')) {
    return url.replace('/full/900,/', '/full/500,/');
  }
  return url;
}

// Helper: deduplicate artifacts strictly by normalized title, imageUrl, and id
export function deduplicateArtifacts(items: Artifact[]): Artifact[] {
  const seenTitles = new Set<string>();
  const seenImages = new Set<string>();
  const seenIds = new Set<string>();
  const deduped: Artifact[] = [];

  for (const item of items) {
    if (!item.id || seenIds.has(item.id)) continue;
    if (!item.imageUrl || seenImages.has(item.imageUrl)) continue;
    if (/wikimedia\.org|wikipedia\.org/i.test(item.imageUrl)) continue;
    const cleanTitle = sanitizeFrontendText(item.title);
    const normTitle = cleanTitle.toLowerCase();
    if (!normTitle || seenTitles.has(normTitle)) continue;

    seenIds.add(item.id);
    seenImages.add(item.imageUrl);
    seenTitles.add(normTitle);

    deduped.push({
      ...item,
      title: cleanTitle,
      description: sanitizeFrontendText(item.description),
      origin: sanitizeFrontendText(item.origin),
      discovery: sanitizeFrontendText(item.discovery),
      materialsDimensions: sanitizeFrontendText(item.materialsDimensions)
    });
  }

  return deduped;
}

export function getAllMuseums(): (Museum & { artifactCount: number })[] {
  return MUSEUMS.map((m) => {
    const summaryMatch = artifactsSummary.museums.find((sm) => sm.slug === m.slug);
    return {
      ...m,
      artifactCount: summaryMatch ? (summaryMatch as any).count ?? (summaryMatch as any).artifactCount ?? 0 : 0
    };
  });
}

export function getMuseumBySlug(slug: string): (Museum & { artifactCount: number }) | undefined {
  const m = MUSEUMS.find((item) => item.slug === slug);
  if (!m) return undefined;
  const summaryMatch = artifactsSummary.museums.find((sm) => sm.slug === m.slug);
  return {
    ...m,
    artifactCount: summaryMatch ? (summaryMatch as any).count ?? (summaryMatch as any).artifactCount ?? 0 : 0
  };
}

export async function fetchMuseumArtifacts(slug: string): Promise<Artifact[]> {
  if (artifactCache[slug]) {
    return artifactCache[slug];
  }

  try {
    const response = await fetch(`/data/museums/${slug}.json`);
    if (response.ok) {
      const data: Artifact[] = await response.json();
      const cleanData = deduplicateArtifacts(data);
      artifactCache[slug] = cleanData;
      return cleanData;
    }
  } catch {
    // ignore fetch error
  }

  console.error(`Unable to load artifacts for museum ${slug}.`);
  return [];
}

export async function fetchArtifactById(id: string): Promise<{ artifact: Artifact; museum: Museum } | undefined> {
  const matchedMuseum = MUSEUMS.find((m) => id.startsWith(m.slug + '-'));
  const slug = matchedMuseum?.slug;

  if (slug) {
    const museum = getMuseumBySlug(slug);
    if (museum) {
      const items = await fetchMuseumArtifacts(slug);
      const found = items.find((a) => a.id === id);
      if (found) {
        return { artifact: found, museum };
      }
    }
  }

  for (const m of MUSEUMS) {
    const items = await fetchMuseumArtifacts(m.slug);
    const found = items.find((a) => a.id === id);
    if (found) {
      const museum = getMuseumBySlug(m.slug) || m;
      return { artifact: found, museum: museum as Museum & { artifactCount: number } };
    }
  }

  return undefined;
}
