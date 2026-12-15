import type { Metadata } from 'next';

import ContactIcons from '@/components/Contact/ContactIcons';
import EmailLink from '@/components/Contact/EmailLink';
import { SchemaGraph } from '@/components/Schema';
import PageWrapper from '@/components/Template/PageWrapper';
import profile from '@/data/profile.json';
import { createPageMetadata } from '@/lib/metadata';
import {
  breadcrumbNode,
  contactPageNode,
  HOME_URL,
  SITE_URL,
} from '@/lib/schema';

const CONTACT_URL = `${SITE_URL}/contact/`;
const CONTACT_DESCRIPTION = `Contact ${profile.name} via email at ${profile.email} or adam@actriant.com, or connect on LinkedIn and GitHub.`;

export const metadata: Metadata = createPageMetadata({
  title: 'Contact',
  description: CONTACT_DESCRIPTION,
  path: '/contact/',
});

export default function ContactPage() {
  return (
    <PageWrapper hideFooter mainClassName="page-main--contact">
      <SchemaGraph
        nodes={[
          contactPageNode({
            url: CONTACT_URL,
            name: 'Contact',
            description: CONTACT_DESCRIPTION,
            hasBreadcrumb: true,
          }),
          breadcrumbNode(CONTACT_URL, [
            { name: 'Home', url: HOME_URL },
            { name: 'Contact', url: CONTACT_URL },
          ]),
        ]}
      />
      <section className="contact-page">
        <header className="contact-header">
          <h1 className="page-title">Get in Touch</h1>
        </header>

        <div className="contact-content">
          <div className="contact-email-block">
            <EmailLink />
            <p className="contact-hint">Usually respond within 24 hours</p>
          </div>

          <div className="contact-divider">
            <span>or find me on</span>
          </div>

          <ContactIcons includeEmail={false} />
        </div>
      </section>
    </PageWrapper>
  );
}
