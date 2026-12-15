import type { Metadata } from 'next';

import { SchemaGraph } from '@/components/Schema';
import Personal from '@/components/Stats/Personal';
import Site from '@/components/Stats/Site';

import PageWrapper from '@/components/Template/PageWrapper';
import { createPageMetadata } from '@/lib/metadata';
import { breadcrumbNode, HOME_URL, SITE_URL, webPageNode } from '@/lib/schema';
import { AUTHOR_NAME } from '@/lib/utils';

const STATS_URL = `${SITE_URL}/stats/`;
const STATS_DESCRIPTION = `Live telemetry and site metrics for ${AUTHOR_NAME} and gardenofadam.com—location, countries visited, repository line count, and build stats.`;

export const metadata: Metadata = createPageMetadata({
  title: 'Stats',
  description: STATS_DESCRIPTION,
  path: '/stats/',
});

export default function StatsPage() {
  return (
    <PageWrapper>
      <SchemaGraph
        nodes={[
          webPageNode({
            url: STATS_URL,
            name: 'Stats',
            description: STATS_DESCRIPTION,
            hasBreadcrumb: true,
          }),
          breadcrumbNode(STATS_URL, [
            { name: 'Home', url: HOME_URL },
            { name: 'Stats', url: STATS_URL },
          ]),
        ]}
      />
      <section className="stats-page">
        <header className="stats-header">
          <h1 className="stats-title">Stats</h1>
          <p className="stats-subtitle">Some fun numbers</p>
        </header>
        <div className="stats-content">
          <section>
            <h2 className="stats-section-title">About me</h2>
            <Personal />
          </section>
          <section>
            <h2 className="stats-section-title">This site</h2>
            <Site />
          </section>
        </div>
      </section>
    </PageWrapper>
  );
}
