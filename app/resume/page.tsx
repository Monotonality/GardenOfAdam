import type { Metadata } from 'next';

import Awards from '@/components/Resume/Awards';
import Certifications from '@/components/Resume/Certifications';
import Courses from '@/components/Resume/Courses';
import Education from '@/components/Resume/Education';
import Experience from '@/components/Resume/Experience';
import References from '@/components/Resume/References';
import ResumeNav from '@/components/Resume/ResumeNav';
import Skills from '@/components/Resume/Skills';
import { SchemaGraph } from '@/components/Schema';
import PageWrapper from '@/components/Template/PageWrapper';
import profile from '@/data/profile.json';
import awards from '@/data/resume/awards';
import certifications from '@/data/resume/certifications';
import courses from '@/data/resume/courses';
import degrees from '@/data/resume/degrees';
import leadership from '@/data/resume/leadership';
import { categories, skills } from '@/data/resume/skills';
import work from '@/data/resume/work';
import { createPageMetadata } from '@/lib/metadata';
import {
  breadcrumbNode,
  HOME_URL,
  profilePageNode,
  SITE_URL as SCHEMA_SITE_URL,
} from '@/lib/schema';
import { AUTHOR_NAME, SITE_URL } from '@/lib/utils';

const RESUME_URL = `${SCHEMA_SITE_URL}/resume/`;
const RESUME_DESCRIPTION = `${AUTHOR_NAME}'s resume — Co-Founder of Actriant specializing in AI, Business Analytics, and Operations Research, with prior work at Motorola Solutions, Dallas Formula Racing, and Apollo.`;

export const metadata: Metadata = createPageMetadata({
  title: 'Resume',
  description: RESUME_DESCRIPTION,
  path: '/resume/',
});

export default function ResumePage() {
  return (
    <PageWrapper>
      <SchemaGraph
        nodes={[
          profilePageNode({
            url: RESUME_URL,
            name: 'Resume',
            description: RESUME_DESCRIPTION,
            hasBreadcrumb: true,
          }),
          breadcrumbNode(RESUME_URL, [
            { name: 'Home', url: HOME_URL },
            { name: 'Resume', url: RESUME_URL },
          ]),
        ]}
      />
      <section className="resume-page">
        <header className="resume-header">
          <h1 className="resume-title">Resume</h1>
          {/* Print-only, but real markup rather than CSS `content`, so it is
              selectable, linkable, and reads from the shared profile. The
              screen layout carries these in the footer, which print hides. */}
          <address className="resume-print-contact">
            {profile.streetAddress}, {profile.addressLocality},{' '}
            {profile.addressRegion} {profile.postalCode}
            <span aria-hidden="true"> · </span>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <span aria-hidden="true"> · </span>
            <a href={`tel:${profile.phone.replace(/\s/g, '')}`}>
              {profile.phone}
            </a>
            <span aria-hidden="true"> · </span>
            <a href={`${SITE_URL}/`}>{SITE_URL.replace(/^https?:\/\//, '')}</a>
            <span aria-hidden="true"> · </span>
            <a href="https://github.com/Monotonality">
              github.com/Monotonality
            </a>
          </address>
        </header>

        <ResumeNav />

        <div className="resume-content">
          <section id="experience" className="resume-section">
            <Experience data={work} />
          </section>

          <section id="leadership" className="resume-section">
            <Experience data={leadership} title="Leadership" />
          </section>

          <section id="awards" className="resume-section">
            <Awards data={awards} />
          </section>

          <section id="education" className="resume-section">
            <Education data={degrees} />
          </section>

          <section id="certifications" className="resume-section">
            <Certifications data={certifications} />
          </section>

          <section id="skills" className="resume-section">
            <Skills skills={skills} categories={categories} />
          </section>

          <section id="courses" className="resume-section">
            <Courses data={courses} />
          </section>

          <section id="references" className="resume-section">
            <References />
          </section>
        </div>
      </section>
    </PageWrapper>
  );
}
