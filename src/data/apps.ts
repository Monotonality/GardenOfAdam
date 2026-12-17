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
  /** When true, listed on /apps but omitted from sitemap.xml (for noindex routes). */
  noindex?: boolean;
}

/**
 * Web apps and interactive tools listed on `/apps`.
 *
 * Pure client-side tools can live directly under `app/apps/<slug>/page.tsx`;
 * full-stack apps hosted elsewhere can link out with `isExternal: true`.
 */
const apps: WebApp[] = [
  {
    slug: 'gardener',
    title: 'Gardener',
    description:
      'First-party web analytics workbench for gardenofadam.com—tracking engaged time, scroll-depth retention funnels, referrer attribution, date/route drilldowns, and a draggable 3D choropleth globe backed by Supabase Postgres RPCs.',
    status: 'live',
    url: '/apps/gardener/',
    isExternal: false,
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Postgres RPC', 'd3-geo'],
    repoUrl: 'https://github.com/Monotonality/GardenOfAdam',
    date: '2026-12-15',
  },
  {
    slug: 'avite',
    title: 'Avite',
    description:
      'Adam Invites — minimal event invites and RSVPs with instant guest-name lookup, +1 support, multi-select bringing items, and a host console backed by Supabase.',
    status: 'live',
    url: '/apps/avite/',
    isExternal: false,
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Postgres RPC'],
    repoUrl: 'https://github.com/Monotonality/GardenOfAdam',
    date: '2026-12-16',
    noindex: true,
  },
];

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
    .filter((app) => !app.isExternal && !app.noindex)
    .map((app) => app.slug);
}

export function getAppBySlug(slug: string): WebApp | undefined {
  return getApps().find((app) => app.slug === slug);
}

export default apps;
