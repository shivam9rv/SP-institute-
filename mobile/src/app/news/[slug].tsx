import { useLocalSearchParams } from 'expo-router';

import { Body, DemoBadge, ErrorState, LoadingState, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet } from '@/lib/api';
import type { NewsDetail } from '@/lib/types';

export default function NewsDetailScreen() {
  const { slug = '' } = useLocalSearchParams<{ slug: string }>();
  const item = useApi(() => apiGet<NewsDetail>(`/api/v1/public/news/${slug}`), [slug]);

  if (item.loading) {
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );
  }
  if (item.error || !item.data) {
    return (
      <Screen>
        <ErrorState message={item.error || 'This story could not be loaded.'} onRetry={item.reload} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>{item.data.title}</Title>
      <DemoBadge show={item.data.is_demo} />
      <Body>{item.data.body}</Body>
    </Screen>
  );
}
