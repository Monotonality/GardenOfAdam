import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import Awards from '@/components/Resume/Awards';
import awards from '@/data/resume/awards';
import ProjectDetailPage from '../projects/[slug]/page';
import ProjectsPage from '../projects/page';
import ResearchPage from '../research/page';

describe('Projects and Research pages', () => {
  it('lists InkParse with the Adam & Clients thumbnail and case study link', () => {
    render(<ProjectsPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Projects' }),
    ).toBeInTheDocument();

    const cardLink = screen.getByRole('link', { name: 'InkParse' });
    expect(cardLink).toHaveAttribute('href', '/projects/inkparse');

    const thumbnail = document.querySelector('.project-card-image img');
    expect(thumbnail).toHaveAttribute(
      'src',
      expect.stringContaining('adam-and-clients.jpg'),
    );
  });

  it('renders the InkParse case study with all three captioned photos and paper links', async () => {
    const element = await ProjectDetailPage({
      params: Promise.resolve({ slug: 'inkparse' }),
    });
    render(element);

    expect(
      screen.getByRole('heading', { level: 1, name: 'InkParse' }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(/UTDSolv Consulting Competition Expo/i).length,
    ).toBeGreaterThanOrEqual(2);

    const images = Array.from(
      document.querySelectorAll('.case-study-figure img'),
    );
    expect(images).toHaveLength(3);
    expect(images[0]).toHaveAttribute(
      'src',
      expect.stringContaining('adam-and-clients.jpg'),
    );
    expect(images[1]).toHaveAttribute(
      'src',
      expect.stringContaining('bench-jeweler.jpg'),
    );
    expect(images[2]).toHaveAttribute(
      'src',
      expect.stringContaining('adam-and-team.jpg'),
    );

    const figcaptions = document.querySelectorAll(
      '.case-study-figure figcaption',
    );
    expect(figcaptions).toHaveLength(3);

    const pdfLinks = screen.getAllByRole('link', {
      name: /read paper \(pdf\)/i,
    });
    expect(pdfLinks).toHaveLength(3);
    expect(pdfLinks[0]).toHaveAttribute(
      'href',
      '/research/inkparse-digitization-speed.pdf',
    );
    expect(pdfLinks[1]).toHaveAttribute(
      'href',
      '/research/inkparse-system-accuracy.pdf',
    );
    expect(pdfLinks[2]).toHaveAttribute(
      'href',
      '/research/inkparse-retrieval-speed.pdf',
    );
  });

  it('lists and links all three InkParse research papers on the research page', () => {
    render(<ResearchPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Research' }),
    ).toBeInTheDocument();
    expect(screen.getByText('INKP-41P-2612-01')).toBeInTheDocument();
    expect(screen.getByText('INKP-41P-2612-02')).toBeInTheDocument();
    expect(screen.getByText('INKP-41P-2612-03')).toBeInTheDocument();

    const pdfLinks = screen.getAllByRole('link', {
      name: /read paper \(pdf\)/i,
    });
    expect(pdfLinks).toHaveLength(3);
    const caseLinks = screen.getAllByRole('link', {
      name: /inkparse case study/i,
    });
    expect(caseLinks).toHaveLength(3);
    for (const link of caseLinks) {
      expect(link).toHaveAttribute('href', '/projects/inkparse');
    }
  });

  it('links UTDSolv Consulting Competition on the resume awards section to InkParse', () => {
    render(<Awards data={awards} />);

    const titleLink = screen.getByRole('link', {
      name: 'UTDSolv Consulting Competition',
    });
    expect(titleLink).toHaveAttribute('href', '/projects/inkparse');

    const ctaLink = screen.getByRole('link', {
      name: /view inkparse case study/i,
    });
    expect(ctaLink).toHaveAttribute('href', '/projects/inkparse');
  });
});
