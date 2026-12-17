import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import AppList from '@/components/Apps/AppList';
import type { WebApp } from '@/data/apps';
import AppsPage from '../apps/page';

describe('apps page', () => {
  it('renders connected apps including Gardener', () => {
    render(<AppsPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Apps' }),
    ).toBeInTheDocument();

    const aviteLink = screen.getByRole('link', { name: 'Avite' });
    expect(aviteLink).toHaveAttribute('href', '/apps/avite');

    const gardenerLink = screen.getByRole('link', { name: 'Gardener' });
    expect(gardenerLink).toHaveAttribute('href', '/apps/gardener');
    expect(screen.getAllByText('Live').length).toBeGreaterThanOrEqual(1);
  });

  it('renders an empty state when passed zero apps', () => {
    render(<AppList apps={[]} />);

    expect(screen.getByText('Nothing connected yet')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'projects' })).toHaveAttribute(
      'href',
      '/projects',
    );
    expect(screen.getByRole('link', { name: 'writing' })).toHaveAttribute(
      'href',
      '/writing',
    );
  });

  it('renders internal and external apps with status, stack, and source links', () => {
    const sampleApps: WebApp[] = [
      {
        slug: 'local-tool',
        title: 'Local Tool',
        description: 'Client-side utility hosted on this site.',
        status: 'live',
        url: '/apps/local-tool/',
        isExternal: false,
        stack: ['React', 'TypeScript'],
        date: '2026-12-01',
      },
      {
        slug: 'external-app',
        title: 'External App',
        description: 'Full-stack app deployed elsewhere.',
        status: 'experimental',
        url: 'https://example.com/app',
        isExternal: true,
        stack: ['Next.js', 'Supabase'],
        repoUrl: 'https://github.com/Monotonality/example',
      },
    ];

    render(<AppList apps={sampleApps} />);

    const internalLink = screen.getByRole('link', { name: 'Local Tool' });
    expect(internalLink).toHaveAttribute('href', '/apps/local-tool');

    const externalLink = screen.getByRole('link', {
      name: /External App/,
    });
    expect(externalLink).toHaveAttribute('href', 'https://example.com/app');
    expect(externalLink).toHaveAttribute('target', '_blank');
    expect(externalLink).toHaveAttribute('rel', 'noopener noreferrer');

    const sourceLink = screen.getByRole('link', { name: /Source/ });
    expect(sourceLink).toHaveAttribute(
      'href',
      'https://github.com/Monotonality/example',
    );
    expect(sourceLink).toHaveAttribute('target', '_blank');
    expect(sourceLink).toHaveAttribute('rel', 'noopener noreferrer');

    expect(screen.getByText('Live')).toBeInTheDocument();
    expect(screen.getByText('Experimental')).toBeInTheDocument();
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('Supabase')).toBeInTheDocument();
  });
});
