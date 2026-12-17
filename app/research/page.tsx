import dayjs from 'dayjs';
import type { Metadata } from 'next';
import Link from 'next/link';

import { SchemaGraph } from '@/components/Schema';
import PageWrapper from '@/components/Template/PageWrapper';
import researchPapers from '@/data/research';
import { createPageMetadata } from '@/lib/metadata';
import {
  breadcrumbNode,
  collectionPageNode,
  HOME_URL,
  SITE_URL,
} from '@/lib/schema';
import { AUTHOR_NAME } from '@/lib/utils';

const RESEARCH_URL = `${SITE_URL}/research/`;
const RESEARCH_DESCRIPTION = `Applied AI, analytics, and operations research technical reports and empirical studies by ${AUTHOR_NAME}.`;

export const metadata: Metadata = createPageMetadata({
  title: 'Research',
  description: RESEARCH_DESCRIPTION,
  path: '/research/',
});

export default function ResearchPage() {
  return (
    <PageWrapper>
      <SchemaGraph
        nodes={[
          collectionPageNode({
            url: RESEARCH_URL,
            name: 'Research',
            description: RESEARCH_DESCRIPTION,
            hasBreadcrumb: true,
          }),
          breadcrumbNode(RESEARCH_URL, [
            { name: 'Home', url: HOME_URL },
            { name: 'Research', url: RESEARCH_URL },
          ]),
        ]}
      />
      <section className="research-page">
        <header className="placeholder-header">
          <h1 className="page-title">Research</h1>
          <p className="page-subtitle">
            Empirical studies, technical reports, and system evaluations.
          </p>
        </header>

        {researchPapers.length === 0 ? (
          <div className="placeholder-empty">
            <p className="placeholder-empty-kicker">Nothing published yet</p>
            <p className="placeholder-empty-copy">
              Research notes, working papers, and technical write-ups will
              appear here soon.
            </p>
          </div>
        ) : (
          <div className="research-list">
            {researchPapers.map((paper) => (
              <article key={paper.id} className="research-item">
                <div className="research-meta">
                  <span className="research-id">{paper.id}</span>
                  <time className="research-date" dateTime={paper.date}>
                    {dayjs(paper.date).format('MMM D, YYYY')}
                  </time>
                  <span className="research-series">{paper.series}</span>
                </div>

                <div className="research-body">
                  <h2 className="research-title">
                    <a
                      href={paper.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {paper.title}
                    </a>
                  </h2>
                  <p className="research-subtitle">{paper.subtitle}</p>
                  <p className="research-authors">{paper.authors}</p>
                  <p className="research-abstract">{paper.abstract}</p>

                  {paper.highlights.length > 0 && (
                    <ul className="research-highlights">
                      {paper.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}

                  <div className="research-links">
                    <a
                      href={paper.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="research-pdf-link"
                    >
                      Read Paper (PDF) ↗
                    </a>
                    {paper.projectPath && paper.projectTitle && (
                      <Link
                        href={paper.projectPath}
                        className="research-project-link"
                      >
                        {paper.projectTitle} Case Study →
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </PageWrapper>
  );
}
