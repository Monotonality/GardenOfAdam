import type { Metadata } from 'next';
import { Suspense } from 'react';

import AviteHostConsole from '@/components/Apps/Avite/AviteHostConsole';
import PageWrapper from '@/components/Template/PageWrapper';
import { SHARE_IMAGE_DIMENSIONS, SITE_URL } from '@/lib/utils';

const AVITE_HOST_DESCRIPTION = 'Manage event details and guest lists.';
const AVITE_SHARE_IMAGE = '/avite-og.png';
const AVITE_HOST_CANONICAL = `${SITE_URL}/apps/avite/host/`;

export const metadata: Metadata = {
  title: {
    absolute: 'Avite: Host',
  },
  description: AVITE_HOST_DESCRIPTION,
  alternates: {
    canonical: AVITE_HOST_CANONICAL,
  },
  openGraph: {
    locale: 'en_US',
    siteName: 'Avite',
    type: 'website',
    url: AVITE_HOST_CANONICAL,
    title: 'Avite: Host',
    description: AVITE_HOST_DESCRIPTION,
    images: [
      {
        url: AVITE_SHARE_IMAGE,
        width: SHARE_IMAGE_DIMENSIONS.width,
        height: SHARE_IMAGE_DIMENSIONS.height,
        alt: 'Avite: Host',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Avite: Host',
    description: AVITE_HOST_DESCRIPTION,
    images: [AVITE_SHARE_IMAGE],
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
