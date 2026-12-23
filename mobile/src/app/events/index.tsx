import { router } from 'expo-router';

import { Body, Card, DemoBadge, EmptyState, ErrorState, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet } from '@/lib/api';
import { formatWhen } from '@/lib/format';
import type { EventItem } from '@/lib/types';

export default function EventsScreen() {
  const events = useApi(() => apiGet<EventItem[]>('/api/v1/public/events'), []);

  return (
    <Screen>
      <Title>Events</Title>
      {events.loading ? <LoadingState /> : null}
      {events.error ? <ErrorState message={events.error} onRetry={events.reload} /> : null}
      {!events.loading && (events.data ?? []).length === 0 ? <EmptyState message="No events have been published yet." /> : null}
      {(events.data ?? []).map((item) => (
        <Card key={item.slug} onPress={() => router.push(`/events/${item.slug}`)}>
          <Body>{item.title}</Body>
          <DemoBadge show={item.is_demo} />
          <Muted>{item.venue || 'Venue has not been published yet.'}</Muted>
          <Muted>{formatWhen(item.starts_at)}</Muted>
          {item.summary ? <Muted>{item.summary}</Muted> : null}
        </Card>
      ))}
    </Screen>
  );
}
