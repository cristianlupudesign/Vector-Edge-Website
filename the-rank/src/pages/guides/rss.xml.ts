import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getGuides } from '../../lib/content';
import { SITE } from '../../config';

export async function GET(context: APIContext) {
  const guides = await getGuides();
  return rss({
    title: `${SITE.name} — guides`,
    description: 'New and updated guides for London PCO drivers.',
    site: context.site ?? SITE.url,
    items: guides.map((g) => ({
      title: g.data.title,
      description: g.data.shortAnswer,
      link: `/guides/${g.id}/`,
      pubDate: g.data.lastChecked,
      categories: [g.data.category],
    })),
    customData: '<language>en-gb</language>',
  });
}
