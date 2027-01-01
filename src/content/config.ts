import { defineCollection, z } from 'astro:content';

// Papers. research.html groups them by `section` (mirroring the CV), each
// group ordered by `order` ascending. The homepage job-market notice links
// the 'Job Market Paper' entry.
const papers = defineCollection({
  type: 'data',
  schema: z.object({
    title: z.string(),
    order: z.number(),
    section: z
      .enum(['Job Market Paper', 'Working Papers', 'Work in Progress'])
      .default('Working Papers'),
    coauthors: z.array(z.string()).optional(),
    url: z.string().url().optional(),
    urlLabel: z.string().optional().default('PDF'),
    ssrn: z.string().url().optional(), // SSRN page, shown after the `url` link
    status: z.string().optional(), // e.g. "Revise & Resubmit"
    abstract: z.string().optional(), // work in progress may not have one yet
    presentations: z.array(z.string()).optional(),
  }),
});

// Talks / seminars. Listed on research page under each paper; also feed "What's new".
const presentations = defineCollection({
  type: 'data',
  schema: z.object({
    venue: z.string(),
    year: z.number(),
    date: z.string().optional(), // ISO date for sorting What's-new
    paper: z.string().optional(), // slug reference (informational)
    note: z.string().optional(),
  }),
});

// Honors, fellowships, awards.
const awards = defineCollection({
  type: 'data',
  schema: z.object({
    name: z.string(),
    year: z.string(), // string to allow ranges like "2026-2027"
    date: z.string().optional(), // ISO date for What's-new sort
    note: z.string().optional(),
    // Opt-in: set to true to surface this award in the homepage "What's new"
    // feed. Awards default to CV/research-record only — the feed is reserved
    // for the few honors worth announcing as news.
    includeInFeed: z.boolean().optional().default(false),
  }),
});

// Courses taught. Order in teaching.html follows `order` ascending.
const teaching = defineCollection({
  type: 'data',
  schema: z.object({
    code: z.string(),
    title: z.string(),
    institution: z.enum(['Baruch College, CUNY', 'Queens College, CUNY']),
    role: z
      .enum(['Adjunct Lecturer', 'Instructor of Record', 'Teaching Assistant'])
      .default('Adjunct Lecturer'),
    order: z.number(),
    websiteUrl: z.string().url().optional(),
    // Terms taught, in human form ("Fall 2025", "Spring 2026"). Rendered as a
    // comma-separated trailing line beneath the course title.
    semesters: z.array(z.string()).optional(),
  }),
});

// Job-market / professional materials. Linked from the homepage and (later) a
// dedicated `/materials.html` once there are multiple entries.
const materials = defineCollection({
  type: 'data',
  schema: z.object({
    title: z.string(),
    file: z.string(), // path served from public/, e.g. "/cv.pdf"
    kind: z.enum(['CV', 'Research Statement', 'Teaching Statement', 'Cover Letter']),
    // ISO date string ("2026-06-01") used to render "Latest version: <month>".
    updated: z.string(),
  }),
});

export const collections = { papers, presentations, awards, teaching, materials };
