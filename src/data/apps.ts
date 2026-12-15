export type AppStatus = 'live' | 'experimental' | 'archived';

export interface WebApp {
  slug: string;
  title: string;
  description: string;
  status: AppStatus;
  /** Internal route (`/apps/<slug>/`) or external deployment URL (`https://...`). */
  url: string;
  isExternal: boolean;
  stack: string[];
  /** Optional source repository URL. */
  repoUrl?: string;
  /** Optional ISO date string (YYYY-MM-DD) for ordering and display. */
  date?: string;
  /** When false, hidden from production listings and static generation. */
  published?: boolean;
}

/**
 * Web apps and interactive tools listed on `/apps`.
 *
 * Pure client-side tools can live directly under `app/apps/<slug>/page.tsx`;
 * full-stack apps hosted elsewhere can link out with `isExternal: true`.
 */
const apps: WebApp[] = [];

export function getApps(): WebApp[] {
  return [...apps]
    .filter((app) => app.published !== false)
    .sort((a, b) => {
      if (a.date && b.date) return b.date.localeCompare(a.date);
      if (a.date) return -1;
      if (b.date) return 1;
      return a.title.localeCompare(b.title);
    });
}

export function getInternalAppSlugs(): string[] {
  return getApps()
    .filter((app) => !app.isExternal)
    .map((app) => app.slug);
}

export function getAppBySlug(slug: string): WebApp | undefined {
  return getApps().find((app) => app.slug === slug);
}

export default apps;
