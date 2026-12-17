export interface ResearchPaper {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  authors: string;
  series: string;
  abstract: string;
  highlights: string[];
  pdfUrl: string;
  projectTitle?: string;
  projectPath?: string;
}

export const researchPapers: ResearchPaper[] = [
  {
    id: 'INKP-41P-2612-01',
    title:
      'Digitization Latency, Token Telemetry, and Labor ROI of Multimodal Human-in-the-Loop OCR for Historical Repair Archives',
    subtitle:
      'A Paired Experimental Evaluation of InkParse on Historical Handwritten Intake Cards',
    date: '2026-12-15',
    authors: 'Adam Torres, Anthony Alston, Varsha Janumpally',
    series: 'InkParse Research Team · Technical Report',
    abstract:
      'Evaluates InkParse—a mobile-friendly human-in-the-loop (HITL) multimodal OCR platform powered by Qwen 3.8 Omni Flash—against traditional manual transcription across N = 258 paired handwritten intake records from Lapidary Arts Jewelry.',
    highlights: [
      '59.0% reduction in mean open-to-submit duration (63.62 s manual vs. 26.07 s HITL; paired t = 27.85, p < 0.001)',
      '98.84% per-card paired win rate (255 of 258 records faster) with 7.3-minute new-operator onboarding',
      '$0.0000793–$0.0000825 direct API inference cost per record ($0.020469 across 248 logged calls)',
      '503.3 net labor hours ($12,578 net ROI) projected across a 50,000-card archive backfill',
    ],
    pdfUrl: '/research/inkparse-digitization-speed.pdf',
    projectTitle: 'InkParse',
    projectPath: '/projects/inkparse/',
  },
  {
    id: 'INKP-41P-2612-02',
    title:
      'Multimodal Extraction Accuracy and Field-Level Failure Taxonomy in Historical Intake Record Digitization',
    subtitle:
      'Evaluation of Raw Extraction Acceptability, Post-Review Fidelity, and ISO-8601 Date Parsing Mismatches across N = 258 Audited Historical Records',
    date: '2026-12-15',
    authors: 'Adam Torres, Anthony Alston, Varsha Janumpally',
    series: 'InkParse Research Team · Technical Report',
    abstract:
      'Independent audit of unassisted multimodal OCR acceptability versus post-HITL PostgreSQL database fidelity across 1,548 schema field slots, decomposing optical recognition failures from strict schema validation mismatches.',
    highlights: [
      '96.5% raw record-level acceptability (9 major rewrites in 258 cards), rising to 99.8% fidelity after HITL review',
      '96.2% field-level accuracy excluding non-standard relative phrasing (91.9% including novel Date Promised formats)',
      '98.6% of Date Promised errors (69 of 70) traced to informal shop shorthand ("10 days", "week-ish") vs. ISO-8601 rules',
      'Only 1 true calendar-date OCR error (0.4%) across the entire 258-card audited corpus',
    ],
    pdfUrl: '/research/inkparse-system-accuracy.pdf',
    projectTitle: 'InkParse',
    projectPath: '/projects/inkparse/',
  },
  {
    id: 'INKP-41P-2612-03',
    title:
      'Quantitative Evaluation of Retrieval Latency in Digitized Historical Ledger Archives: Paired Benchmarks and Algorithmic Scaling of InkParse',
    subtitle:
      'Empirical Time-to-Retrieve Analysis of PostgreSQL Metric Indexing versus Physical Search across Historical Handwritten Invoices',
    date: '2026-12-15',
    authors: 'Adam Torres, Anthony Alston, Varsha Janumpally',
    series: 'InkParse Research Team · Technical Report',
    abstract:
      'Benchmarks end-to-end human-in-the-loop Time-to-Retrieve (TTR) for PostgreSQL trigram indexing paired with Levenshtein fuzzy string matching against physical archive search across N = 35 paired lookups and a 100,000-record scaling simulation.',
    highlights: [
      '93.27% reduction in mean retrieval time (121.05 s manual vs. 8.14 s indexed; 14.87× speedup, p < 0.001)',
      '100% win rate across 35 paired trials (15.3× faster by Client Name; 14.5× faster by Phone Number)',
      '20.4× reduction in retrieval time standard deviation (56.40 s manual vs. 2.77 s digital)',
      '16.2 s end-to-end TTR at 100,000 simulated records versus >50 minutes (>3,000 s) linear physical search',
    ],
    pdfUrl: '/research/inkparse-retrieval-speed.pdf',
    projectTitle: 'InkParse',
    projectPath: '/projects/inkparse/',
  },
];

export default researchPapers;
