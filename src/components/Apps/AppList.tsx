import Link from 'next/link';

import type { AppStatus, WebApp } from '@/data/apps';
import { formatDate } from '@/lib/utils';

const STATUS_LABELS: Record<AppStatus, string> = {
  live: 'Live',
  experimental: 'Experimental',
  archived: 'Archived',
};

interface AppListProps {
  apps: WebApp[];
}

export default function AppList({ apps }: AppListProps) {
  if (apps.length === 0) {
    return (
      <div className="apps-empty">
        <p className="apps-empty-kicker">Nothing connected yet</p>
        <p className="apps-empty-copy">
          Web apps and interactive tools will appear here as they are connected.
          In the meantime, you can browse earlier experiments in the{' '}
          <Link href="/projects/">archive</Link> or read essays under{' '}
          <Link href="/writing/">writing</Link>.
        </p>
      </div>
    );
  }

  return (
    <div className="apps-list">
      {apps.map((app) => (
        <article key={app.slug} className="app-item">
          <div className="app-meta">
            <span className={`app-status app-status--${app.status}`}>
              <span className="app-status-mark" aria-hidden="true" />
              {STATUS_LABELS[app.status]}
            </span>
            {app.date && (
              <time className="app-date" dateTime={app.date}>
                {formatDate(app.date)}
              </time>
            )}
          </div>

          <div className="app-body">
            <h2 className="app-title">
              {app.isExternal ? (
                <a
                  href={app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="app-title-link"
                >
                  {app.title}
                  <span className="app-external" aria-hidden="true">
                    ↗
                  </span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <Link href={app.url} className="app-title-link">
                  {app.title}
                </Link>
              )}
            </h2>

            <p className="app-description">{app.description}</p>

            {(app.stack.length > 0 || app.repoUrl) && (
              <div className="app-footer">
                {app.stack.length > 0 && (
                  <div className="app-stack">
                    {app.stack.map((tech) => (
                      <span key={tech} className="tech-tag">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                {app.repoUrl && (
                  <a
                    href={app.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="app-repo-link"
                  >
                    Source
                    <span className="app-external" aria-hidden="true">
                      ↗
                    </span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
