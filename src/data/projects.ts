export interface ProjectMetric {
  label: string;
  value: string;
  detail: string;
}

export interface ProjectFigure {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

export interface ProjectRecommendation {
  title: string;
  summary: string;
}

export interface ProjectCaseStudy {
  kicker: string;
  client: string;
  location: string;
  role: string;
  recognition?: string;
  team: string[];
  headline: string;
  metrics: ProjectMetric[];
  leadFigure: ProjectFigure;
  benchFigure: ProjectFigure;
  teamFigure: ProjectFigure;
  problemParagraphs: string[];
  architectureParagraphs: string[];
  validationSummary: string;
  recommendations: ProjectRecommendation[];
  paperIds: string[];
}

export interface Project {
  slug: string;
  title: string;
  subtitle?: string;
  link?: string;
  image: string;
  date: string;
  desc: string;
  tech?: string[];
  featured?: boolean;
  caseStudy?: ProjectCaseStudy;
}

const data: Project[] = [
  {
    slug: 'inkparse',
    title: 'InkParse',
    subtitle: 'AI Strategy Consulting · Lapidary Arts',
    link: '/projects/inkparse/',
    image: '/images/projects/inkparse/adam-and-clients.jpg',
    date: '2026-12-15',
    desc: 'Engineered AI-vision data extraction systems and automated business intelligence pipelines to convert 50,000+ physical records into a searchable data warehouse enabling automated analytics insight regarding operations efficiency, customer lifetime value, predicted customer buying behavior, and more. Cut digitization labor costs by 59%, achieved 99.8% data extraction fidelity, and saved $13,000 in immediate labor cost.',
    tech: [
      'Next.js',
      'TypeScript',
      'Qwen 3.8 Omni Flash',
      'OpenRouter',
      'Supabase',
      'PostgreSQL',
      'Levenshtein Search',
    ],
    featured: true,
    caseStudy: {
      kicker: 'CASE STUDY · LAPIDARY ARTS JEWELRY · PLANO, TX',
      client: 'Lapidary Arts Jewelry',
      location: 'Plano, TX',
      role: 'Project Manager & Lead Researcher',
      recognition:
        '1st Place, UTDSolv Consulting Competition Expo (145 teams · 700+ students)',
      team: [
        'Adam Torres (Project Manager & AI Engineer)',
        'Varsha Janumpally (Data Analyst & UI/UX)',
        'Anthony Alston (Study Coordinator & Executor)',
      ],
      headline:
        'Turning five decades of handwritten jewelry repair tickets into an AI-indexed operations and analytics ledger.',
      metrics: [
        {
          label: 'Digitization Speed',
          value: '59.0% faster',
          detail: 'Mean time dropped from 63.62 s manual to 26.07 s (N = 258)',
        },
        {
          label: 'Post-Review Fidelity',
          value: '99.8%',
          detail: '96.5% raw AI acceptability at $0.000079 per card',
        },
        {
          label: 'Indexed Retrieval',
          value: '14.87× speedup',
          detail: '8.14 s vs. 121.05 s manual (16.2 s at 100k records)',
        },
        {
          label: 'Backfill Labor ROI',
          value: '503.3 hrs saved',
          detail: '$12,578 net savings across a 50,000-card archive',
        },
      ],
      leadFigure: {
        src: '/images/projects/inkparse/adam-and-clients.jpg',
        alt: 'Adam Torres standing alongside Lapidary Arts Jewelry leadership in their Plano showroom',
        caption:
          'At the Lapidary Arts Jewelry showroom in Plano, Texas, alongside client leadership after delivering the InkParse platform and empirical validation.',
        width: 3888,
        height: 2592,
      },
      benchFigure: {
        src: '/images/projects/inkparse/bench-jeweler.jpg',
        alt: 'Close-up of a Lapidary Arts bench jeweler working on a custom diamond ring setting',
        caption:
          'Fine bench work at Lapidary Arts Jewelry—intake tickets behind every piece capture bespoke stone settings, mounting details, pricing, and informal turnaround commitments in handwritten trade shorthand.',
        width: 3888,
        height: 2592,
      },
      teamFigure: {
        src: '/images/projects/inkparse/adam-and-team.jpg',
        alt: 'The InkParse project team photographed with Lapidary Arts Jewelry owners and master bench jeweler',
        caption:
          'Team 6 (Varsha Janumpally, Anthony Alston, and Adam Torres) with Lapidary Arts Jewelry leadership and master jeweler at project delivery.',
        width: 3888,
        height: 2592,
      },
      problemParagraphs: [
        'Founded in 1976, Lapidary Arts Jewelry has crafted custom jewelry and restorations in Plano and Dallas for five decades while running service intake on handwritten paper tickets. Over 50,000 historical repair cards sat unindexed in cold storage.',
        'Finding an old repair ticket or checking prior pricing forced employees into a linear physical search across storage boxes—averaging over two minutes per lookup in a small pilot stack and scaling past 52 minutes at full archive volume—while customer lifetime value, repeat-visit behavior, and service-line profitability remained trapped on paper.',
        'Developed as a UT Dallas consulting capstone (BPS 4395) and judged against real commercial impact, this engagement won 1st Place at the UTDSolv Consulting Competition Expo—outperforming 700+ students across 145 consulting teams for technical innovation and measurable client ROI.',
      ],
      architectureParagraphs: [
        'We engineered InkParse as a password-gated, mobile-first Next.js application backed by Supabase PostgreSQL so store staff can photograph intake cards straight from a phone, tablet, or workstation. Images route server-side through OpenRouter to Qwen 3.8 Omni Flash tuned for cursive handwriting and jewelry terminology across six structured fields: Client Name, Phone Number, Date, Date Promised, Instructions, and Price.',
        'Rather than committing raw AI output blindly, InkParse pairs every scan with a side-by-side human-in-the-loop review screen and explicit schema fallback fields (date_promised_text, na_fields, invalid_fields). Informal shop annotations like "10 days" or "week-ish" are preserved verbatim instead of breaking strict ISO-8601 date validation, while PostgreSQL trigram indexing and Levenshtein fuzzy matching power sub-20-second lookups.',
      ],
      validationSummary:
        'To move beyond anecdotal demos, our team designed and executed three empirical evaluations across 258 paired historical intake cards and 35 timed retrieval trials, confirming statistically significant speed, accuracy, and search-latency gains.',
      recommendations: [
        {
          title: '1. Execute a phased summer backfill sprint',
          summary:
            'Dedicate 2–3 hours daily during June–August—when incoming ticket volume drops by 80%—to digitize the 50,000-card archive in ~9 workweeks with InkParse instead of 22 workweeks manually.',
        },
        {
          title: '2. Target 3+ visit conversion for VIP retention',
          summary:
            'Only 14% of customers are repeat visitors yet they generate 36% of total revenue. Moving a customer to 4+ visits increases average lifetime value by $1,577 (from $570 overall to $4,043 for loyal high-value clients).',
        },
        {
          title: '3. Reprice and triage low-margin chain & clasp work',
          summary:
            'Chain and clasp repairs consume 17% of shop job volume while contributing under 2% of revenue, creating avoidable queue drag during peak November–December weeks.',
        },
        {
          title: '4. Calibrate Q4 turnaround SLAs to empirical distributions',
          summary:
            'With Q4 driving 49% of annual job volume, quoting expectations around actual 10–15 day medians and 21–36 day 90th-percentile turnaround prevents holiday bottlenecks.',
        },
      ],
      paperIds: ['INKP-41P-2612-01', 'INKP-41P-2612-02', 'INKP-41P-2612-03'],
    },
  },
];

export function getProjectSlugs(): string[] {
  return data.map((project) => project.slug);
}

export function getProjectBySlug(slug: string): Project | undefined {
  return data.find((project) => project.slug === slug);
}

export default data;
