import type { Metadata } from 'next';
import Link from 'next/link';

import HomeGardenerPreview from '@/components/Home/HomeGardenerPreview';
import { SchemaGraph } from '@/components/Schema';
import Hero from '@/components/Template/Hero';
import PageWrapper from '@/components/Template/PageWrapper';
import { sharedOpenGraph, sharedTwitter } from '@/lib/metadata';
import { HOME_URL, profilePageNode } from '@/lib/schema';
import { AUTHOR_NAME, formatDate, SITE_URL } from '@/lib/utils';
import { getWritingItems } from '@/lib/writing';

const HOME_TITLE = `${AUTHOR_NAME} — AI & Analytics, Actriant & daRSVP`;
const HOME_DESCRIPTION =
  'Adam Torres is an AI & Analytics student at UT Dallas, consultant at Actriant, and creator of daRSVP—building software, research, and tools.';

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    ...sharedOpenGraph,
    type: 'website',
    url: `${SITE_URL}/`,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
  twitter: {
    ...sharedTwitter,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
};

export default function HomePage() {
  const recentWriting = getWritingItems()
    .filter((item) => item.date)
    .slice(0, 3);

  return (
    <PageWrapper mainClassName="page-main--hero">
      <SchemaGraph
        nodes={[profilePageNode({ url: HOME_URL, name: AUTHOR_NAME })]}
      />
      <Hero />
      <div className="home-lower-grid">
        <section className="home-writing" aria-labelledby="home-writing-title">
          <div className="home-section-header">
            <div>
              <span className="home-section-kicker">Recent signal</span>
              <h2 id="home-writing-title">Latest writing</h2>
            </div>
            <Link href="/writing/" className="home-section-link">
              View all
            </Link>
          </div>
          <div className="home-writing-list">
            {recentWriting.map((item) => {
              const content = (
                <>
                  <span className="home-writing-meta">
                    {formatDate(item.date)} · {item.source}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </>
              );

              return item.isExternal ? (
                <a
                  key={item.url}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="home-writing-item"
                >
                  {content}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <Link
                  key={item.url}
                  href={item.url}
                  className="home-writing-item"
                >
                  {content}
                </Link>
              );
            })}
          </div>
        </section>

        <HomeGardenerPreview />
      </div>
    </PageWrapper>
  );
}
