import type { Metadata } from 'next';

import PlaceholderSection from '@/components/Template/PlaceholderSection';
import { createPageMetadata } from '@/lib/metadata';
import { AUTHOR_NAME } from '@/lib/utils';

const PROJECTS_DESCRIPTION = `Software projects, technical builds, and engineering work by ${AUTHOR_NAME}.`;

export const metadata: Metadata = createPageMetadata({
  title: 'Projects',
  description: PROJECTS_DESCRIPTION,
  path: '/projects/',
});

export default function ProjectsPage() {
  return (
    <PlaceholderSection
      title="Projects"
      path="/projects/"
      description={PROJECTS_DESCRIPTION}
      subtitle="Software products, engineering builds, and technical case studies."
      emptyMessage="Projects and case studies will appear here soon."
    />
  );
}
