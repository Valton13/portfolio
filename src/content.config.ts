import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

/**
 * Finished projects (shown as cards on the home page and as full case-study
 * pages) and in-progress projects (shown in a small separate "unfinished"
 * list). To add a project, drop one Markdown file into src/content/projects/.
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    /** Short problem statement shown on the home-page card. */
    problem: z.string().optional(),
    status: z.enum(['finished', 'in-progress']).default('finished'),
    /** Controls display order. Lower numbers appear first. */
    order: z.number().int(),
    /** Marks the flagship project. */
    flagship: z.boolean().default(false),
    stack: z.array(z.string()).default([]),
    repo: z.url().optional(),
    live: z.url().optional(),
    /** The single proven result shown on the home-page card, if any. */
    result: z
      .object({
        value: z.string(),
        label: z.string(),
      })
      .optional(),
    /** Key of the architecture diagram rendered on the project page, if any. */
    diagram: z.string().optional(),
    /** Hide from the built site while still keeping the file in the repo. */
    draft: z.boolean().default(false),
  }),
});

/**
 * Published writing. The home page only renders the Writing section when at
 * least one non-draft post exists. Add a post by creating a Markdown file in
 * src/content/writing/.
 */
const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishedAt: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, writing };
