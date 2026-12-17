import { SchemaGraph } from '@/components/Schema';
import PageWrapper from '@/components/Template/PageWrapper';
import {
  breadcrumbNode,
  collectionPageNode,
  HOME_URL,
  SITE_URL,
} from '@/lib/schema';

interface PlaceholderSectionProps {
  title: string;
  path: string;
  description: string;
  subtitle: string;
  kicker?: string;
  emptyMessage: string;
}

export default function PlaceholderSection({
  title,
  path,
  description,
  subtitle,
  kicker = 'Nothing published yet',
  emptyMessage,
}: PlaceholderSectionProps) {
  const canonicalUrl = `${SITE_URL}${path}`;

  return (
    <PageWrapper>
      <SchemaGraph
        nodes={[
          collectionPageNode({
            url: canonicalUrl,
            name: title,
            description,
            hasBreadcrumb: true,
          }),
          breadcrumbNode(canonicalUrl, [
            { name: 'Home', url: HOME_URL },
            { name: title, url: canonicalUrl },
          ]),
        ]}
      />
      <section className="placeholder-page">
        <header className="placeholder-header">
          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle">{subtitle}</p>
        </header>

        <div className="placeholder-empty">
          <p className="placeholder-empty-kicker">{kicker}</p>
          <p className="placeholder-empty-copy">{emptyMessage}</p>
        </div>
      </section>
    </PageWrapper>
  );
}
