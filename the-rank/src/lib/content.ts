import { getCollection, type CollectionEntry } from 'astro:content';

export type Guide = CollectionEntry<'guides'>;
export type Week = CollectionEntry<'weeks'>;
export type Issue = CollectionEntry<'newsletter'>;

/** Published guides, newest first by publish date then title. */
export async function getGuides(): Promise<Guide[]> {
  const all = await getCollection('guides', (g) => !g.data.draft);
  return all.sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime() || a.data.title.localeCompare(b.data.title),
  );
}

export async function getDraftGuides(): Promise<Guide[]> {
  return getCollection('guides', (g) => g.data.draft);
}

/**
 * Related guides: explicit `related` first (published only), then topped up with
 * guides from the same category so every guide links to at least three others.
 */
export function relatedFor(guide: Guide, all: Guide[], min = 3, max = 5): Guide[] {
  const bySlug = new Map(all.map((g) => [g.id, g]));
  const out: Guide[] = [];
  for (const slug of guide.data.related) {
    const g = bySlug.get(slug);
    if (g && g.id !== guide.id && !out.includes(g)) out.push(g);
  }
  if (out.length < min) {
    for (const g of all) {
      if (out.length >= min) break;
      if (g.id !== guide.id && !out.includes(g) && g.data.category === guide.data.category) out.push(g);
    }
  }
  if (out.length < min) {
    for (const g of all) {
      if (out.length >= min) break;
      if (g.id !== guide.id && !out.includes(g)) out.push(g);
    }
  }
  return out.slice(0, max);
}

export async function getWeeks(): Promise<Week[]> {
  const all = await getCollection('weeks');
  return all.sort((a, b) => b.data.weekOf.getTime() - a.data.weekOf.getTime());
}

export async function getIssues(): Promise<Issue[]> {
  const all = await getCollection('newsletter', (i) => !i.data.draft);
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** "Start here" path for new drivers. */
export const START_HERE = [
  { slug: 'how-to-get-a-pco-licence', step: 'Licence' },
  { slug: 'pco-car-hire-vs-rent-to-buy-vs-buying', step: 'Car' },
  { slug: 'pco-insurance-explained', step: 'Insurance' },
  { slug: 'how-much-do-pco-drivers-earn', step: 'Earnings' },
];
