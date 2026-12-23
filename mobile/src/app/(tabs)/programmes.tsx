import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Body, Card, DemoBadge, EmptyState, ErrorState, Field, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { apiGet } from '@/lib/api';
import { labelize } from '@/lib/format';
import type { ProgrammeListItem } from '@/lib/types';

const LEVELS = [
  { id: '', label: 'All' },
  { id: 'ug', label: 'UG' },
  { id: 'pg', label: 'PG' },
  { id: 'diploma', label: 'Diploma' },
  { id: 'doctoral', label: 'Doctoral' },
];

export default function ProgrammesScreen() {
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('');
  const programmes = useApi(() => apiGet<ProgrammeListItem[]>('/api/v1/public/programmes'), []);

  const filtered = useMemo(() => {
    const rows = programmes.data ?? [];
    return rows.filter((item) => {
      const matchesLevel = !level || item.level === level;
      const haystack = `${item.name} ${item.department}`.toLowerCase();
      const matchesQuery = !query || haystack.includes(query.toLowerCase());
      return matchesLevel && matchesQuery;
    });
  }, [programmes.data, level, query]);

  return (
    <Screen>
      <Title>Programmes</Title>
      <Muted>These catalogue records come from the institute API. Sample programmes are labelled DEMO.</Muted>
      <Field value={query} onChangeText={setQuery} placeholder="Search programmes" />
      <View style={styles.filters}>
        {LEVELS.map((item) => (
          <Pressable key={item.id} onPress={() => setLevel(item.id)} style={[styles.chip, level === item.id && styles.chipOn]}>
            <Text style={[styles.chipText, level === item.id && styles.chipTextOn]}>{item.label}</Text>
          </Pressable>
        ))}
      </View>
      {programmes.loading ? <LoadingState /> : null}
      {programmes.error ? <ErrorState message={programmes.error} onRetry={programmes.reload} /> : null}
      {!programmes.loading && !programmes.error && filtered.length === 0 ? (
        <EmptyState message="No programmes match this search." />
      ) : null}
      {filtered.map((item) => (
        <Card key={item.slug} onPress={() => router.push(`/programmes/${item.slug}`)}>
          <Title>{item.name}</Title>
          <Muted>
            {item.department} · {labelize(item.study_mode)}
          </Muted>
          <DemoBadge show={item.is_demo} />
        </Card>
      ))}
      <Card onPress={() => router.push('/departments')}>
        <Body>Browse departments</Body>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: Colors.goldSoft, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: Colors.white },
  chipOn: { backgroundColor: Colors.navy, borderColor: Colors.navy },
  chipText: { color: Colors.navy },
  chipTextOn: { color: Colors.white },
});
