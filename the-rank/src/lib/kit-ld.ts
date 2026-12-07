import type { KitItem } from './money';
import { SITE } from '../config';

/** ItemList of Products for Driver Kit pages. No ratings or prices are invented. */
export function kitItemList(items: KitItem[], pageUrl: string, name: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    url: new URL(pageUrl, SITE.url).href,
    itemListElement: items.map((k, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Product',
        name: k.name,
        description: k.why,
        category: k.category,
        url: `${new URL(pageUrl, SITE.url).href}#${k.id}`,
      },
    })),
  };
}
