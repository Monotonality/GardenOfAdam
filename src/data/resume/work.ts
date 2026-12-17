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
    name: 'Actriant',
    position: 'CEO',
    url: 'https://actriant.org',
    startDate: '2025-08-01',
    summary:
      'Software and applied R&D company developing Automated Analytics & Intelligence products alongside applied AI and operations research.',
    highlights: [
      'Architect and ship Automated Analytics & Intelligence software and custom internal systems, including end-to-end order-lifecycle platforms replacing manual workflows.',
      'Invented daRSVP, an algorithmic NLP framework designed to mitigate working memory loss and comprehension drop-off in high-throughput Rapid Serial Visual Presentation (RSVP).',
      'Modeled real-time dynamic rendering logic that modulates token dwell times (90ms–400ms) and inserts contextual micro-pauses (150ms–300ms) at clause boundaries to align display speed with human cognitive capacity.',
    ],
  },
  {
    name: 'AAIR Labs',
    position: 'Founder / Executive Director',
    url: 'https://www.aairlabs.org/about',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    highlights: [
      'Founded The Applied AI Research Lab at The University of Texas at Dallas and led 25+ graduate and undergraduate researchers across 12+ AI research initiatives, resulting in 8 working papers and 4 open-source deployments.',
      'Mentored researchers on best practices in data science, automation, web scraping, experimental design, and emerging AI technologies.',
    ],
  },
  {
    name: 'Motorola Solutions',
    position: 'Software Systems Intern',
    url: 'https://www.motorolasolutions.com/',
    startDate: '2026-05-01',
    endDate: '2026-08-31',
    highlights: [
      'Designed custom analytics & financial projection models to identify and deploy automations which saved over $818K+ in labor costs and 11,000+ employee hours.',
      'Architected "SIGNAL," an AI knowledge retrieval system using vector databases, parallel async queries, and automated ETL pipelines (ServiceNow, Salesforce, Drive) to stream relevant troubleshooting data to operators in real time.',
    ],
  },
];

export default work;
