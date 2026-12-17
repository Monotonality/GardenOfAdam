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
    position: 'Co-Founder',
    url: 'https://actriant.org',
    startDate: '2025-08-01',
    summary:
      'Co-founded a software and applied R&D company building Automated Analytics & Intelligence products alongside custom enterprise tooling.',
    highlights: [
      'Architect and ship Automated Analytics & Intelligence software and custom internal systems, including end-to-end order-lifecycle platforms replacing manual workflows.',
      'Direct applied AI, operations research, and workflow automation R&D—translating predictive and optimization models into production software.',
    ],
  },
  {
    name: 'Motorola Solutions',
    position: 'Software Systems Intern',
    url: 'https://www.motorolasolutions.com/',
    startDate: '2026-05-01',
    endDate: '2026-08-31',
    highlights: [
      'Built analytics and financial projection models to identify and deploy workflow automations, targeting $818K+ in labor savings and 11,000+ recaptured hours (5-year outlook).',
      'Architected SIGNAL, a real-time AI knowledge retrieval system using vector databases, parallel asynchronous queries, and automated ETL pipelines (ServiceNow, Salesforce, Google Drive) to accelerate operator triage.',
    ],
  },
];

export default work;
