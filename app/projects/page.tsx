import type { Metadata } from 'next';

import Cell from '@/components/Projects/Cell';
import { SchemaGraph } from '@/components/Schema';
import PageWrapper from '@/components/Template/PageWrapper';
import data from '@/data/projects';
import { createPageMetadata } from '@/lib/metadata';
import {
  breadcrumbNode,
  collectionPageNode,
  HOME_URL,
  SITE_URL,
} from '@/lib/schema';
import { AUTHOR_NAME } from '@/lib/utils';

const PROJECTS_URL = `${SITE_URL}/projects/`;
const PROJECTS_DESCRIPTION = `Software projects, technical builds, and engineering case studies by ${AUTHOR_NAME}.`;

export const metadata: Metadata = createPageMetadata({
  title: 'Projects',
  description: PROJECTS_DESCRIPTION,
  path: '/projects/',
});

export default function ProjectsPage() {
  return (
    <PageWrapper>
      <SchemaGraph
        nodes={[
          collectionPageNode({
            url: PROJECTS_URL,
            name: 'Projects',
            description: PROJECTS_DESCRIPTION,
            hasBreadcrumb: true,
          }),
          breadcrumbNode(PROJECTS_URL, [
            { name: 'Home', url: HOME_URL },
            { name: 'Projects', url: PROJECTS_URL },
          ]),
        ]}
      />
      <section className="projects-page">
        <header className="placeholder-header">
          <h1 className="page-title">Projects</h1>
          <p className="page-subtitle">
            Software products, engineering builds, and technical case studies.
          </p>
        </header>

        {data.length === 0 ? (
          <div className="placeholder-empty">
            <p className="placeholder-empty-kicker">Nothing published yet</p>
            <p className="placeholder-empty-copy">
              Projects and case studies will appear here soon.
            </p>
          </div>
        ) : (
          <div className="projects-grid">
            {data.map((project) => (
              <Cell data={project} key={project.slug} />
            ))}
          </div>
        )}
      </section>
    </PageWrapper>
  );
}
