import type { Metadata } from 'next';

import PlaceholderSection from '@/components/Template/PlaceholderSection';
import { createPageMetadata } from '@/lib/metadata';
import { AUTHOR_NAME } from '@/lib/utils';

const RESEARCH_DESCRIPTION = `Applied AI, analytics, and operations research work and papers by ${AUTHOR_NAME}.`;

export const metadata: Metadata = createPageMetadata({
  title: 'Research',
  description: RESEARCH_DESCRIPTION,
  path: '/research/',
});

export default function ResearchPage() {
  return (
    <PlaceholderSection
      title="Research"
      path="/research/"
      description={RESEARCH_DESCRIPTION}
      subtitle="Applied AI, analytics, and operations research notes and papers."
      emptyMessage="Research notes, working papers, and technical write-ups will appear here soon."
    />
  );
}
