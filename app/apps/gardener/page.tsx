import type { Metadata } from 'next';

import GardenerDashboard from '@/components/Apps/Gardener/GardenerDashboard';
import { SchemaGraph } from '@/components/Schema';
import PageWrapper from '@/components/Template/PageWrapper';
import { createPageMetadata } from '@/lib/metadata';
import { breadcrumbNode, HOME_URL, SITE_URL, webPageNode } from '@/lib/schema';
import { AUTHOR_NAME } from '@/lib/utils';

const GARDENER_URL = `${SITE_URL}/apps/gardener/`;
const GARDENER_DESCRIPTION = `First-party web analytics workbench for ${AUTHOR_NAME} and gardenofadam.com—engaged time, scroll depth funnels, referrer attribution, date/route drilldowns, and a 3D choropleth globe.`;

export const metadata: Metadata = createPageMetadata({
  title: 'Gardener',
  description: GARDENER_DESCRIPTION,
  path: '/apps/gardener/',
});

export default function GardenerPage() {
  return (
    <PageWrapper mainClassName="page-main--gardener">
      <SchemaGraph
        nodes={[
          webPageNode({
            url: GARDENER_URL,
            name: 'Gardener',
            description: GARDENER_DESCRIPTION,
            hasBreadcrumb: true,
          }),
          breadcrumbNode(GARDENER_URL, [
            { name: 'Home', url: HOME_URL },
            { name: 'Apps', url: `${SITE_URL}/apps/` },
            { name: 'Gardener', url: GARDENER_URL },
          ]),
        ]}
      />
      <GardenerDashboard />
    </PageWrapper>
  );
}
