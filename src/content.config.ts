import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.string(),
    archiveDate: z.boolean().optional(),
    updated: z.string().optional(),
    excerpt: z.string(),
    image: z.string(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().optional().default(false),
  }),
});

const meta = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/meta' }),
  schema: z.object({
    title: z.string(),
    slug: z.string().optional(),
    description: z.string(),
    email: z.string().optional(),
    location: z.string().optional(),
    responseTime: z.string().optional(),
    timezone: z.string().optional(),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    short_description: z.string(),
    image: z.string(),
    technologies: z.array(z.string()),
    status: z.object({
      label: z.string(),
      url: z.string().url(),
    }).optional(),
    github: z.string().optional(),
    demo: z.string().optional(),
    order: z.number(),
    archived: z.boolean().default(false),
    citation: z.string().optional(),
  }),
});

export const collections = {
  blog,
  meta,
  projects,
};
