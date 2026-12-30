import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const isoDate = z
  .union([z.string(), z.date()])
  .transform((val) => (val instanceof Date ? val.toISOString().slice(0, 10) : val));

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string(),
    description: z.string(),
    h1: z.string().optional(),
    category: z.enum(['入门必读', '下载与平台', '订阅与配置', '技术百科', '机场选购', '故障排查']),
    keywords: z.array(z.string()).default([]),
    publishedAt: isoDate,
    updatedAt: isoDate,
    readingMinutes: z.number().int().positive(),
    order: z.number().int().default(100),
    featured: z.boolean().default(false),
    summary: z.string(),
    /** 文章内容适用的 FlClash 版本，例如「FlClash v0.9.7」。 */
    appliesTo: z.string().optional(),
    /** 文章内容适用的系统，例如「Windows 10 及以上」。 */
    systems: z.string().optional(),
    sources: z
      .array(
        z.object({
          label: z.string(),
          url: z.string().url(),
          note: z.string().optional(),
        })
      )
      .default([]),
    faqs: z
      .array(
        z.object({
          q: z.string(),
          a: z.string(),
        })
      )
      .default([]),
    related: z.array(z.string()).default([]),
  }),
});

export const collections = { guides };
