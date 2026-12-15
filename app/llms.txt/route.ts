import { getApps } from '@/data/apps';
import { CONTACT_EMAILS } from '@/data/contact';
import { getGalleryCollections } from '@/data/gallery';
import profile from '@/data/profile.json';
import routes from '@/data/routes';
import { AUTHOR_NAME, SITE_DESCRIPTION, SITE_URL } from '@/lib/utils';
import { getWritingItems } from '@/lib/writing';

export const dynamic = 'force-static';

function canonicalRouteUrl(path: string): string {
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}/`;
}

export async function GET() {
  const writingItems = getWritingItems();
  const galleryCollections = getGalleryCollections().filter((c) => c.published);
  const apps = getApps();

  const pageLines = routes
    .filter((route) => !route.index)
    .map((route) => `- [${route.label}](${canonicalRouteUrl(route.path)})`);

  const writingLines = writingItems.map((item) => {
    const href = item.isExternal ? item.url : `${SITE_URL}${item.url}`;
    const meta = item.date ? ` (${item.date}, ${item.source})` : '';
    return `- [${item.title}](${href})${meta}: ${item.description}`;
  });

  const galleryLines = galleryCollections.map(
    (c) =>
      `- [${c.title}](${SITE_URL}/gallery/${c.slug}/): ${c.medium} — ${c.description}`,
  );

  const appLines =
    apps.length > 0
      ? apps.map((app) => {
          const href = app.isExternal ? app.url : `${SITE_URL}${app.url}`;
          return `- [${app.title}](${href}) (${app.status}): ${app.description}`;
        })
      : ['- No external or internal web apps connected yet.'];

  const body = `# ${AUTHOR_NAME}

> ${SITE_DESCRIPTION}

- Website: ${SITE_URL}/
- Role: ${profile.role} at ${profile.employer}
- Focus: ${profile.focus}
- Location: ${profile.currentCity}
- Email: ${CONTACT_EMAILS.join(', ')}

## Main Pages

${pageLines.join('\n')}

## Writing & Articles

${writingLines.join('\n')}

## Gallery

${galleryLines.join('\n')}

## Web Apps

${appLines.join('\n')}
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
