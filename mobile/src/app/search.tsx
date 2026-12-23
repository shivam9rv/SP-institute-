import { router } from 'expo-router';
import { useState } from 'react';

import { Body, Card, DemoBadge, Field, Heading, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet } from '@/lib/api';
import type { SearchPayload } from '@/lib/types';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const results = useApi(
    () =>
      query.trim().length >= 2
        ? apiGet<SearchPayload>(`/api/v1/public/search?q=${encodeURIComponent(query.trim())}`)
        : Promise.resolve({} as SearchPayload),
    [query],
  );

  return (
    <Screen>
      <Title>Search</Title>
      <Field value={query} onChangeText={setQuery} placeholder="Search courses, departments, news, events" />
      {query.trim().length < 2 ? <Muted>Type at least two letters.</Muted> : null}
      {results.error ? <Muted>{results.error}</Muted> : null}
      {Object.entries((results.data ?? {}) as SearchPayload).map(([group, items]) => {
        const rows = items ?? [];
        return (
        <Card key={group}>
          <Heading>{group}</Heading>
          {rows.length === 0 ? <Muted>No matches.</Muted> : null}
          {rows.map((item) => (
            <Card
              key={item.slug}
              onPress={() => {
                if (group === 'news') router.push(`/news/${item.slug}`);
                else if (group === 'events') router.push(`/events/${item.slug}`);
                else if (group === 'departments') router.push(`/departments/${item.slug}`);
                else router.push('/programmes');
              }}>
              <Body>{item.name || item.title}</Body>
              <DemoBadge show={item.is_demo} />
            </Card>
          ))}
        </Card>
        );
      })}
    </Screen>
  );
}
