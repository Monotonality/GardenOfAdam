import type { MetadataRoute } from 'next';

import { getInternalAppSlugs } from '@/data/apps';
import { getGalleryCollectionSlugs } from '@/data/gallery';
import { getProjectSlugs } from '@/data/projects';
import routes from '@/data/routes';
import { getAllPosts } from '@/lib/posts';
import { SITE_URL } from '@/lib/utils';

export const dynamic = 'force-static';

type ChangeFrequency = NonNullable<
  MetadataRoute.Sitemap[number]['changeFrequency']
>;

const ROUTE_META: Record<
  string,
  { changeFrequency: ChangeFrequency; priority: number }
> = {
  '/': { changeFrequency: 'monthly', priority: 1 },
  '/about': { changeFrequency: 'monthly', priority: 0.8 },
  '/resume': { changeFrequency: 'monthly', priority: 0.8 },
  '/writing': { changeFrequency: 'weekly', priority: 0.8 },
  '/gallery': { changeFrequency: 'monthly', priority: 0.7 },
  '/apps': { changeFrequency: 'weekly', priority: 0.8 },
  '/projects': { changeFrequency: 'monthly', priority: 0.8 },
  '/research': { changeFrequency: 'monthly', priority: 0.8 },
  '/stats': { changeFrequency: 'weekly', priority: 0.5 },
  '/contact': { changeFrequency: 'yearly', priority: 0.5 },
};

function canonicalPageUrl(path: string): string {
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}/`;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();

  const staticEntries: MetadataRoute.Sitemap = routes.map((route) => {
    const meta = ROUTE_META[route.path] ?? {
      changeFrequency: 'monthly' as ChangeFrequency,
      priority: 0.5,
    };

    return {
      url: canonicalPageUrl(route.path),
      changeFrequency: meta.changeFrequency,
      priority: meta.priority,
    };
  });

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_URL}/writing/${post.slug}/`,
    lastModified: new Date(post.date),
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  const galleryEntries: MetadataRoute.Sitemap = getGalleryCollectionSlugs().map(
    (slug) => ({
      url: `${SITE_URL}/gallery/${slug}/`,
      changeFrequency: 'monthly',
      priority: 0.65,
    }),
  );

  const projectEntries: MetadataRoute.Sitemap = getProjectSlugs().map(
    (slug) => ({
      url: `${SITE_URL}/projects/${slug}/`,
      changeFrequency: 'monthly',
      priority: 0.7,
    }),
  );

  const appEntries: MetadataRoute.Sitemap = getInternalAppSlugs().map(
    (slug) => ({
      url: `${SITE_URL}/apps/${slug}/`,
      changeFrequency: 'monthly',
      priority: 0.65,
    }),
  );

  return [
    ...staticEntries,
    ...postEntries,
    ...galleryEntries,
    ...projectEntries,
    ...appEntries,
  ];
}
