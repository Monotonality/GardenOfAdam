'use client';

import { useSearchParams } from 'next/navigation';

import AviteDirectory from './AviteDirectory';
import AviteEventView from './AviteEventView';

export default function AviteApp() {
  const searchParams = useSearchParams();
  const eventSlug = searchParams.get('event')?.trim() || '';

  if (eventSlug) {
    return <AviteEventView slug={eventSlug} />;
  }

  return <AviteDirectory />;
}
