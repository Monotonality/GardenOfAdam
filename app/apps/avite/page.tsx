import type { Metadata } from 'next';
import { Suspense } from 'react';

import AviteApp from '@/components/Apps/Avite/AviteApp';
import PageWrapper from '@/components/Template/PageWrapper';
import { createPageMetadata } from '@/lib/metadata';

const AVITE_DESCRIPTION =
  'Avite (Adam Invites) — find your name, RSVP, and see who is bringing what.';

export const metadata: Metadata = {
  ...createPageMetadata({
    title: 'Avite',
    description: AVITE_DESCRIPTION,
    path: '/apps/avite/',
  }),
  title: {
    absolute: 'Avite',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AvitePage() {
  return (
    <PageWrapper mainClassName="page-main--avite">
      <Suspense
        fallback={
          <div className="avite-shell">
            <div className="avite-loading" aria-busy="true" />
          </div>
        }
      >
        <AviteApp />
      </Suspense>
    </PageWrapper>
  );
}
