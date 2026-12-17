import { describe, expect, it } from 'vitest';

import researchPapers from '../research';

describe('research data', () => {
  it('exports the published technical reports', () => {
    expect(researchPapers).toHaveLength(3);
  });

  it('uses unique report IDs and valid local PDF paths', () => {
    const ids = new Set(researchPapers.map((paper) => paper.id));
    expect(ids.size).toBe(researchPapers.length);

    for (const paper of researchPapers) {
      expect(paper.title.trim().length).toBeGreaterThan(0);
      expect(paper.pdfUrl).toMatch(/^\/research\/.+\.pdf$/);
      expect(paper.projectPath).toBe('/projects/inkparse/');
    }
  });
});
