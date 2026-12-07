import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { CATEGORY_IDS } from './data/categories';

const source = z.object({
  title: z.string(),
  url: z.string().url(),
});

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z
    .object({
      title: z.string(),
      description: z.string().max(200),
      category: z.enum(CATEGORY_IDS),
      shortAnswer: z.string(),
      publishedAt: z.coerce.date(),
      lastChecked: z.coerce.date(),
      draft: z.boolean().default(false),
      generalInfoNote: z.boolean().default(false),
      affiliates: z.array(z.string()).default([]),
      related: z.array(z.string()).default([]),
      keyFigures: z
        .array(z.object({ label: z.string(), value: z.string(), note: z.string().optional() }))
        .max(4)
        .default([]),
      faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
      sources: z.array(source).default([]),
      outline: z.array(z.string()).default([]),
    })
    .refine((g) => g.draft || g.sources.length > 0, {
      message: 'Published guides must list at least one source',
    }),
});

const hotspot = z.object({
  name: z.string(),
  venue: z.string(),
  area: z.string(),
  date: z.coerce.date(),
  time: z.string(),
  finish: z.string().optional(),
  tip: z.string(),
  lat: z.number().optional(),
  lon: z.number().optional(),
  source: z.string().url(),
});

const weeks = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/weeks' }),
  schema: z.object({
    weekOf: z.coerce.date(),
    title: z.string(),
    summary: z.string(),
    lastChecked: z.coerce.date(),
    hotspots: z.array(hotspot).default([]),
    closures: z
      .array(
        z.object({
          road: z.string(),
          area: z.string(),
          when: z.string(),
          detail: z.string(),
          source: z.string().url(),
        }),
      )
      .default([]),
    changes: z
      .array(
        z.object({
          title: z.string(),
          detail: z.string(),
          effective: z.string(),
          source: z.string().url(),
        }),
      )
      .default([]),
  }),
});

const newsletter = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/newsletter' }),
  schema: z.object({
    title: z.string(),
    issue: z.number().int().positive(),
    date: z.coerce.date(),
    summary: z.string(),
    draft: z.boolean().default(false),
    sources: z.array(source).default([]),
  }),
});

export const collections = { guides, weeks, newsletter };
