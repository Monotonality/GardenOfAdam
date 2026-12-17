/**
 * Conforms to https://jsonresume.org/schema/
 */
export interface Position {
  name: string;
  position: string;
  url: string;
  startDate: string;
  endDate?: string;
  summary?: string;
  highlights?: string[];
}

const work: Position[] = [
  {
    name: 'Motorola Solutions',
    position: 'Software Systems Intern',
    url: 'https://www.motorolasolutions.com/',
    startDate: '2026-05-01',
    endDate: '2026-08-31',
    highlights: [
      'Conducted business analytics across 5 global teams, identifying $1.2M (26,000 hours) in operational inefficiency recoverable through process and management optimizations.',
      'Built analytics and financial models to prioritize automations, reducing targeted workflow times by 34.8% and saving $818K+ and 11,000+ hours.',
      'Architected SIGNAL, a real-time AI knowledge retrieval system pulling from ServiceNow, Salesforce, and Drive to surface troubleshooting context during live calls.',
    ],
  },
  {
    name: 'Actriant Research Labs',
    position: 'Artificial Intelligence Researcher',
    url: 'https://actriant.org',
    startDate: '2026-06-01',
    endDate: '2026-12-31',
    highlights: [
      'Investigated human-computer interaction methods to develop improved systems for high-speed information transfer between digital systems and humans.',
      'Invented daRSVP, an algorithmic NLP framework for adaptive Rapid Serial Visual Presentation aimed at sustaining comprehension under high-throughput reading loads.',
      'Engineered pacing algorithms with 90–400 ms token dwell times and 150–300 ms syntactic/clause micro-pauses matched to predicted working-memory limits.',
    ],
  },
  {
    name: 'Actriant Solutions',
    position: 'Co-Founder',
    url: 'https://actriant.org',
    startDate: '2026-12-01',
    highlights: [
      'Developing automated intelligence and analytics software that extracts, structures, and surfaces insights from underutilized business data sources to inform stakeholders.',
      'Leading technical strategy and cross-functional execution from concept through early prototyping, aligning system capabilities with commercial viability.',
    ],
  },
];

export default work;
