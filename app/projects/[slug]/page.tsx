import dayjs from 'dayjs';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { SchemaGraph } from '@/components/Schema';
import PageWrapper from '@/components/Template/PageWrapper';
import { getProjectBySlug, getProjectSlugs } from '@/data/projects';
import researchPapers from '@/data/research';
import { sharedOpenGraph, sharedTwitter } from '@/lib/metadata';
import { breadcrumbNode, HOME_URL, SITE_URL, webPageNode } from '@/lib/schema';
import { AUTHOR_NAME } from '@/lib/utils';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return { title: 'Project Not Found' };
  }

  const canonicalUrl = `${SITE_URL}/projects/${project.slug}/`;
  const leadFigure = project.caseStudy?.leadFigure;
  const shareImage = leadFigure
    ? {
        images: [
          {
            url: new URL(leadFigure.src, SITE_URL).toString(),
            width: leadFigure.width,
            height: leadFigure.height,
            alt: leadFigure.alt,
          },
        ],
      }
    : {};

  return {
    title: project.title,
    description: project.desc,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      ...sharedOpenGraph,
      type: 'article',
      url: canonicalUrl,
      title: `${project.title} | ${AUTHOR_NAME}`,
      description: project.desc,
      ...shareImage,
    },
    twitter: {
      ...sharedTwitter,
      title: `${project.title} | ${AUTHOR_NAME}`,
      description: project.desc,
      ...shareImage,
    },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project || !project.caseStudy) {
    notFound();
  }

  const { caseStudy } = project;
  const canonicalUrl = `${SITE_URL}/projects/${project.slug}/`;
  const linkedPapers = researchPapers.filter((paper) =>
    caseStudy.paperIds.includes(paper.id),
  );

  return (
    <PageWrapper>
      <SchemaGraph
        nodes={[
          webPageNode({
            url: canonicalUrl,
            name: project.title,
            description: project.desc,
            hasBreadcrumb: true,
          }),
          breadcrumbNode(canonicalUrl, [
            { name: 'Home', url: HOME_URL },
            { name: 'Projects', url: `${SITE_URL}/projects/` },
            { name: project.title, url: canonicalUrl },
          ]),
        ]}
      />

      <article className="case-study">
        <nav className="case-study-back-wrap" aria-label="Breadcrumb">
          <Link href="/projects/" className="case-study-back">
            ← Projects
          </Link>
        </nav>

        <header className="case-study-header">
          <p className="case-study-kicker">{caseStudy.kicker}</p>
          <h1 className="case-study-title">{project.title}</h1>
          <p className="case-study-subtitle">{caseStudy.headline}</p>

          <dl className="case-study-meta">
            <div>
              <dt>Timeline</dt>
              <dd>{dayjs(project.date).format('MMM YYYY')}</dd>
            </div>
            <div>
              <dt>Client</dt>
              <dd>
                {caseStudy.client} · {caseStudy.location}
              </dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>{caseStudy.role}</dd>
            </div>
            {caseStudy.recognition && (
              <div>
                <dt>Recognition</dt>
                <dd>{caseStudy.recognition}</dd>
              </div>
            )}
          </dl>

          {project.tech && project.tech.length > 0 && (
            <div className="case-study-tech">
              {project.tech.map((item) => (
                <span key={item} className="tech-tag">
                  {item}
                </span>
              ))}
            </div>
          )}
        </header>

        <figure className="case-study-figure case-study-figure--lead">
          <Image
            src={caseStudy.leadFigure.src}
            alt={caseStudy.leadFigure.alt}
            width={caseStudy.leadFigure.width}
            height={caseStudy.leadFigure.height}
            sizes="(max-width: 760px) 100vw, 880px"
            priority
          />
          <figcaption>{caseStudy.leadFigure.caption}</figcaption>
        </figure>

        <section className="case-study-metrics" aria-label="Measured results">
          {caseStudy.metrics.map((metric) => (
            <div key={metric.label} className="case-study-metric">
              <span className="case-study-metric-label">{metric.label}</span>
              <strong className="case-study-metric-value">
                {metric.value}
              </strong>
              <span className="case-study-metric-detail">{metric.detail}</span>
            </div>
          ))}
        </section>

        <section className="case-study-section" aria-labelledby="cs-problem">
          <h2 id="cs-problem" className="case-study-section-title">
            01 · Context &amp; Problem
          </h2>
          {caseStudy.problemParagraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>

        <section
          className="case-study-section"
          aria-labelledby="cs-architecture"
        >
          <h2 id="cs-architecture" className="case-study-section-title">
            02 · System Architecture &amp; HITL Workflow
          </h2>
          {caseStudy.architectureParagraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}

          <figure className="case-study-figure">
            <Image
              src={caseStudy.benchFigure.src}
              alt={caseStudy.benchFigure.alt}
              width={caseStudy.benchFigure.width}
              height={caseStudy.benchFigure.height}
              sizes="(max-width: 760px) 100vw, 880px"
            />
            <figcaption>{caseStudy.benchFigure.caption}</figcaption>
          </figure>
        </section>

        <section className="case-study-section" aria-labelledby="cs-research">
          <div className="case-study-section-head">
            <h2 id="cs-research" className="case-study-section-title">
              03 · Empirical Validation &amp; Papers
            </h2>
            <Link href="/research/" className="case-study-index-link">
              All research →
            </Link>
          </div>
          <p>{caseStudy.validationSummary}</p>

          <div className="case-study-papers">
            {linkedPapers.map((paper) => (
              <article key={paper.id} className="case-study-paper-card">
                <div className="case-study-paper-meta">
                  <span className="research-id">{paper.id}</span>
                  <span>{dayjs(paper.date).format('MMM D, YYYY')}</span>
                </div>
                <h3>{paper.title}</h3>
                <p>{paper.abstract}</p>
                <div className="case-study-paper-links">
                  <a
                    href={paper.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="case-study-pdf-link"
                  >
                    Read Paper (PDF) ↗
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="case-study-section" aria-labelledby="cs-insights">
          <h2 id="cs-insights" className="case-study-section-title">
            04 · Strategic Recommendations Delivered
          </h2>
          <div className="case-study-rec-grid">
            {caseStudy.recommendations.map((rec) => (
              <div key={rec.title} className="case-study-rec-item">
                <h3>{rec.title}</h3>
                <p>{rec.summary}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="case-study-section" aria-labelledby="cs-team">
          <h2 id="cs-team" className="case-study-section-title">
            05 · Team &amp; Collaboration
          </h2>
          <ul className="case-study-team-list">
            {caseStudy.team.map((member) => (
              <li key={member}>{member}</li>
            ))}
          </ul>

          <figure className="case-study-figure">
            <Image
              src={caseStudy.teamFigure.src}
              alt={caseStudy.teamFigure.alt}
              width={caseStudy.teamFigure.width}
              height={caseStudy.teamFigure.height}
              sizes="(max-width: 760px) 100vw, 880px"
            />
            <figcaption>{caseStudy.teamFigure.caption}</figcaption>
          </figure>
        </section>
      </article>
    </PageWrapper>
  );
}
