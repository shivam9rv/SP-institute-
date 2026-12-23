import { Body, Card, DemoBadge, ErrorState, Heading, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet } from '@/lib/api';
import type { CmsPage } from '@/lib/types';

export function CmsScreen({ slug, fallbackTitle }: { slug: string; fallbackTitle: string }) {
  const page = useApi(() => apiGet<CmsPage>(`/api/v1/public/pages/${slug}`), [slug]);

  if (page.loading) {
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );
  }
  if (page.error || !page.data) {
    return (
      <Screen>
        <ErrorState message={page.error || 'This page could not be loaded.'} onRetry={page.reload} />
      </Screen>
    );
  }

  const sections = page.data.sections.length
    ? page.data.sections
    : [{ heading: page.data.title || fallbackTitle, body: 'This page is an editable placeholder.' }];

  return (
    <Screen>
      <Title>{page.data.title || fallbackTitle}</Title>
      {page.data.is_placeholder ? (
        <>
          <DemoBadge show />
          <Muted>This page still uses DEMO or placeholder copy. Official details will replace it when published.</Muted>
        </>
      ) : null}
      {sections.map((section) => (
        <Card key={`${section.heading}-${section.body}`}>
          <Heading>{section.heading || page.data?.title || fallbackTitle}</Heading>
          <Body>{section.body || 'This section has not been published yet.'}</Body>
        </Card>
      ))}
    </Screen>
  );
}
