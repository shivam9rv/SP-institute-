import { useLocalSearchParams } from 'expo-router';

import { Body, DemoBadge, ErrorState, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet } from '@/lib/api';
import { formatWhen } from '@/lib/format';
import type { EventDetail } from '@/lib/types';

export default function EventDetailScreen() {
  const { slug = '' } = useLocalSearchParams<{ slug: string }>();
  const item = useApi(() => apiGet<EventDetail>(`/api/v1/public/events/${slug}`), [slug]);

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
        <ErrorState message={item.error || 'This event could not be loaded.'} onRetry={item.reload} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>{item.data.title}</Title>
      <DemoBadge show={item.data.is_demo} />
      <Muted>{item.data.venue || 'Venue has not been published yet.'}</Muted>
      <Muted>{formatWhen(item.data.starts_at)}</Muted>
      <Body>{item.data.body || item.data.summary || 'Details for this event have not been published yet.'}</Body>
    </Screen>
  );
}
