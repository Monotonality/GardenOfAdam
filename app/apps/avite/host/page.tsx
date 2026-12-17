import type { Metadata } from 'next';
import { Suspense } from 'react';

import AviteHostConsole from '@/components/Apps/Avite/AviteHostConsole';
import PageWrapper from '@/components/Template/PageWrapper';
import { createPageMetadata } from '@/lib/metadata';

const AVITE_HOST_DESCRIPTION =
  'Host console for creating events and managing guest lists in Avite.';

export const metadata: Metadata = {
  ...createPageMetadata({
    title: 'Avite Host Console',
    description: AVITE_HOST_DESCRIPTION,
    path: '/apps/avite/host/',
  }),
  title: {
    absolute: 'Avite: Host',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AviteHostPage() {
  return (
    <PageWrapper mainClassName="page-main--avite">
      <Suspense
        fallback={
          <div className="avite-shell">
            <div className="avite-loading" aria-busy="true" />
          </div>
        }
      >
        <AviteHostConsole />
      </Suspense>
    </PageWrapper>
  );
}
