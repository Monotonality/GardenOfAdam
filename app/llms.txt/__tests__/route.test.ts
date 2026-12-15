import { describe, expect, it } from 'vitest';

import { CONTACT_EMAILS } from '@/data/contact';
import { AUTHOR_NAME, SITE_URL } from '@/lib/utils';
import { GET } from '../route';

describe('llms.txt route', () => {
  it('renders machine-readable site context with canonical links', async () => {
    const response = await GET();
    const text = await response.text();

    expect(response.headers.get('Content-Type')).toContain('text/plain');
    expect(text).toContain(`# ${AUTHOR_NAME}`);
    expect(text).toContain(`${SITE_URL}/writing/what-is-darsvp/`);
    expect(text).toContain(`${SITE_URL}/apps/`);
    for (const email of CONTACT_EMAILS) {
      expect(text).toContain(email);
    }
  });
});
