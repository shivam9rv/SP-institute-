import { router } from 'expo-router';

import { Body, Card, DemoBadge, EmptyState, ErrorState, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet } from '@/lib/api';
import type { NewsItem } from '@/lib/types';

export default function NewsScreen() {
  const news = useApi(() => apiGet<NewsItem[]>('/api/v1/public/news'), []);

  return (
    <Screen>
      <Title>News</Title>
      <Muted>Stories load from the institute API. Sample stories are labelled DEMO.</Muted>
      {news.loading ? <LoadingState /> : null}
      {news.error ? <ErrorState message={news.error} onRetry={news.reload} /> : null}
      {!news.loading && !news.error && (news.data ?? []).length === 0 ? <EmptyState message="No news has been published yet." /> : null}
      {(news.data ?? []).map((item) => (
        <Card key={item.slug} onPress={() => router.push(`/news/${item.slug}`)}>
          <Body>{item.title}</Body>
          <DemoBadge show={item.is_demo} />
          {item.excerpt ? <Muted>{item.excerpt}</Muted> : null}
        </Card>
      ))}
    </Screen>
  );
}
