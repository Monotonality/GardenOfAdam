import type { Metadata } from 'next';

import AppList from '@/components/Apps/AppList';
import { SchemaGraph } from '@/components/Schema';
import PageWrapper from '@/components/Template/PageWrapper';
import { getApps } from '@/data/apps';
import { createPageMetadata } from '@/lib/metadata';
import {
  breadcrumbNode,
  collectionPageNode,
  HOME_URL,
  SITE_URL,
} from '@/lib/schema';
import { AUTHOR_NAME } from '@/lib/utils';

const APPS_URL = `${SITE_URL}/apps/`;

const APPS_DESCRIPTION = `Interactive web apps, utilities, and software tools built by ${AUTHOR_NAME}—spanning browser tools and full-stack projects.`;

export const metadata: Metadata = createPageMetadata({
  title: 'Apps',
  description: APPS_DESCRIPTION,
  path: '/apps/',
});

export default function AppsPage() {
  const apps = getApps();

  return (
    <PageWrapper>
      <SchemaGraph
        nodes={[
          collectionPageNode({
            url: APPS_URL,
            name: 'Apps',
            description: APPS_DESCRIPTION,
            hasBreadcrumb: true,
          }),
          breadcrumbNode(APPS_URL, [
            { name: 'Home', url: HOME_URL },
            { name: 'Apps', url: APPS_URL },
          ]),
        ]}
      />
      <section className="apps-page">
        <header className="apps-header">
          <h1 className="page-title">Apps</h1>
          <p className="page-subtitle">
            Interactive web apps, utilities, and tools I build and ship.
          </p>
        </header>

        <AppList apps={apps} />
      </section>
    </PageWrapper>
  );
}
