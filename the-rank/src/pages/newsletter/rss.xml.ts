import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getIssues } from '../../lib/content';
import { SITE } from '../../config';

export async function GET(context: APIContext) {
  const issues = await getIssues();
  return rss({
    title: `${SITE.name} — weekly newsletter`,
    description: 'Hotspots, road closures and rule changes for London PCO drivers, every week.',
    site: context.site ?? SITE.url,
    items: issues.map((i) => ({
      title: `#${i.data.issue}: ${i.data.title}`,
      description: i.data.summary,
      link: `/newsletter/${i.id}/`,
      pubDate: i.data.date,
    })),
    customData: '<language>en-gb</language>',
  });
}
