/** Phrases cycled in the homepage hero typewriter. */
export const HERO_ROTATOR_PHRASES = [
  'CEO @ Actriant',
  'AI Strategy Consultant',
  'Ex-Software Systems @ Motorola',
  'Ex-Director @ Applied AI Research Labs at UT Dallas',
  'Interdisciplinary Researcher',
  'daRSVP inventor',
  'B.S. Business Analytics and Artificial Intelligence',
  'Mentor & builder',
  'Jazz Piano Teacher',
  'Award Winning Pastel Artist',
  'Photographer',
] as const;

/** Width anchor for the typewriter row so deleting to empty does not reflow the hero. */
export const HERO_ROTATOR_LONGEST_PHRASE = HERO_ROTATOR_PHRASES.reduce(
  (longest, phrase) => (phrase.length > longest.length ? phrase : longest),
  HERO_ROTATOR_PHRASES[0],
);
