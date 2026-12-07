import affiliates from '../data/affiliates.json';
import sponsors from '../data/sponsors.json';
import houseAds from '../data/house-ads.json';
import kit from '../data/kit.json';
import { AMAZON } from '../config';

export interface Affiliate {
  id: string;
  name: string;
  category: string;
  description: string;
  url: string;
  network?: string;
  cta: string;
  disclosure: string;
  approvedCopy: string;
  active: boolean;
}

export interface Sponsor {
  id: string;
  sponsor: string;
  headline: string;
  body: string;
  cta: string;
  url: string;
  placements: ('site' | 'newsletter' | 'video')[];
  start: string;
  end: string;
  active: boolean;
}

export interface HouseAd {
  id: string;
  business: string;
  headline: string;
  body: string;
  cta: string;
  url: string;
  audience: string[];
  active: boolean;
}

export interface KitItem {
  id: string;
  name: string;
  category: string;
  why: string;
  suits: string;
  priceBand: string;
  pros: string[];
  cons: string[];
  lookFor?: string[];
  amazonUrl?: string;
  tested: boolean;
  label?: string;
  guide?: string;
}

export const AFFILIATES = affiliates as Affiliate[];
export const SPONSORS = sponsors as Sponsor[];
export const HOUSE_ADS = houseAds as HouseAd[];
export const KIT = kit as KitItem[];

/**
 * A partner only goes live when it's switched on AND has a real URL AND has approved copy.
 * That stops an unapproved or half-configured partner ever reaching a page.
 */
export const isLive = (a: Affiliate | undefined): boolean =>
  !!a && a.active && /^https:\/\//.test(a.url) && a.approvedCopy.trim().length > 0;

export const getAffiliate = (id: string) => AFFILIATES.find((a) => a.id === id);

export const liveAffiliates = (ids: string[]): Affiliate[] =>
  ids.map(getAffiliate).filter((a): a is Affiliate => isLive(a));

export const AFFILIATE_REL = 'sponsored nofollow noopener';

export function activeSponsor(placement: Sponsor['placements'][number], on = new Date()): Sponsor | undefined {
  const day = on.toISOString().slice(0, 10);
  return SPONSORS.find((s) => s.active && s.placements.includes(placement) && s.start <= day && day <= s.end);
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function isoWeek(d: Date): number {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - y.getTime()) / 86400000 + 1) / 7);
}

/**
 * Picks at most one house ad for a page. Prefers ads whose audience matches the page's
 * category, and rotates week by week (the site rebuilds every week) and page by page.
 */
export function pickHouseAd(pageKey: string, category?: string, on = new Date()): HouseAd | undefined {
  const active = HOUSE_ADS.filter((a) => a.active);
  if (!active.length) return undefined;
  const matching = category ? active.filter((a) => a.audience.includes(category)) : [];
  const pool = matching.length ? matching : active;
  return pool[hash(pageKey + isoWeek(on)) % pool.length];
}

/** Amazon link with the tag swapped in — only used when AMAZON_ENABLED is on. */
export function amazonLink(item: KitItem): string | undefined {
  if (!AMAZON.AMAZON_ENABLED || !item.amazonUrl) return undefined;
  return item.amazonUrl.replace('{{AMAZON_TAG}}', encodeURIComponent(AMAZON.tag));
}
