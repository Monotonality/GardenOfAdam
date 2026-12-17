import type { Metadata } from 'next';
import { Suspense } from 'react';

import AviteApp from '@/components/Apps/Avite/AviteApp';
import PageWrapper from '@/components/Template/PageWrapper';
import { SHARE_IMAGE_DIMENSIONS, SITE_URL } from '@/lib/utils';

const AVITE_DESCRIPTION = 'Open invite for party details and RSVP.';
const AVITE_SHARE_IMAGE = '/avite-og.png';
const AVITE_CANONICAL = `${SITE_URL}/apps/avite/`;

export const metadata: Metadata = {
  title: {
    absolute: 'Avite',
  },
  description: AVITE_DESCRIPTION,
  alternates: {
    canonical: AVITE_CANONICAL,
  },
  openGraph: {
    locale: 'en_US',
    siteName: 'Avite',
    type: 'website',
    url: AVITE_CANONICAL,
    title: 'Party Invite',
    description: AVITE_DESCRIPTION,
    images: [
      {
        url: AVITE_SHARE_IMAGE,
        width: SHARE_IMAGE_DIMENSIONS.width,
        height: SHARE_IMAGE_DIMENSIONS.height,
        alt: 'Party Invite — View Details & RSVP',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Party Invite',
    description: AVITE_DESCRIPTION,
    images: [AVITE_SHARE_IMAGE],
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
