export interface Award {
  title: string;
  subtitle?: string;
  link?: string;
  linkLabel?: string;
  highlights: string[];
}

const awards: Award[] = [
  {
    title: 'UTDSolv Consulting Competition',
    subtitle: '1st Place, Project Manager',
    link: '/projects/inkparse/',
    linkLabel: 'View InkParse Case Study →',
    highlights: [
      'Outperformed 700+ students across 145 consulting teams in innovation and client impact through a strategic engagement for Lapidary Arts Jewelry.',
      'Engineered InkParse, an AI-vision and data extraction platform that digitized 50,000+ physical records into a structured database to forecast customer buying behavior, uncover service-delivery bottlenecks, and optimize pricing strategy.',
      'Cut digitization labor costs by 59% and saved an estimated 4 months of manual work, unlocking decades of previously inaccessible operational data.',
    ],
  },
  {
    title: 'Nash Leadership Award',
    subtitle: 'Nash Fellowship Program',
    highlights: [
      'Selected for exemplary leadership amongst a cohort of 30+ student leaders for my academic and managerial impact at the Applied AI Research Labs at the University of Texas at Dallas.',
    ],
  },
  {
    title: 'Owlie Award, Student Impact',
    subtitle: 'Naveen Jindal School of Management',
    highlights: [
      "Built and deployed an Enterprise Resource Planning (ERP) platform supporting volunteer tracking, financial requests, and committee management for the Undergraduate Dean's Council (UGDC), serving 6,300+ students.",
    ],
  },
];

export default awards;
