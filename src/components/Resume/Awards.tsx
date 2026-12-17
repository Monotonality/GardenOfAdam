import Link from 'next/link';

import type { Award } from '@/data/resume/awards';

interface AwardsProps {
  data: Award[];
}

export default function Awards({ data }: AwardsProps) {
  return (
    <div className="awards">
      <div className="title">
        <h2>Awards</h2>
      </div>
      {data.map((award) => (
        <article className="award-container" key={award.title}>
          <header>
            <h3>
              {award.link ? (
                <Link href={award.link} className="award-title-link">
                  {award.title}
                </Link>
              ) : (
                <span className="award-title">{award.title}</span>
              )}
              {award.subtitle ? (
                <span className="award-subtitle">{award.subtitle}</span>
              ) : null}
            </h3>
          </header>
          {award.highlights.length > 0 ? (
            <ul className="points">
              {award.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          ) : null}
          {award.link ? (
            <p className="award-link-row">
              <Link href={award.link} className="award-link">
                {award.linkLabel ?? 'View case study →'}
              </Link>
            </p>
          ) : null}
        </article>
      ))}
    </div>
  );
}
