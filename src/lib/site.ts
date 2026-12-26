/** Public facts about the site, shared by the metadata, robots.txt and the sitemap. */
export const SITE_NAME = "Nutshell";

export const SITE_TITLE = "Nutshell | STEM lessons by learning objective";

export const SITE_DESCRIPTION =
  "Grade 10 and 11 STEM, organized by learning objective. Short concept lessons, objective quizzes and timed exams.";

/**
 * Public origin of the site, without a trailing slash.
 * NEXT_PUBLIC_SITE_URL wins. On Vercel the production domain is picked up automatically, so a deployed demo gets
 * correct absolute URLs (canonical links, link previews, sitemap) without any setup. Server-side use only.
 */
const origin =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const SITE_URL = origin.replace(/\/+$/, "");
