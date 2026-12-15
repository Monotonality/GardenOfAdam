import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { CONTACT_EMAILS } from '@/data/contact';
import ContactPage from '../contact/page';

describe('contact page', () => {
  it('uses the main region as the centering surface without a duplicate footer', () => {
    render(<ContactPage />);

    expect(screen.getByRole('main')).toHaveClass('page-main--contact');
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /^Email/ })).toHaveLength(1);
  });

  it('configures personal and Actriant emails for the animated contact link', () => {
    expect(CONTACT_EMAILS).toEqual([
      'adam.j.tor@gmail.com',
      'adam@actriant.com',
      'adam.torres@actriant.com',
    ]);
  });
});
