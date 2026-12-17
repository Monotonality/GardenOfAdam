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
              <span className="award-title">{award.title}</span>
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
        </article>
      ))}
    </div>
  );
}
