import { router } from 'expo-router';

import { Body, Card, DemoBadge, EmptyState, ErrorState, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet } from '@/lib/api';
import type { DepartmentItem } from '@/lib/types';

export default function DepartmentsScreen() {
  const departments = useApi(() => apiGet<DepartmentItem[]>('/api/v1/public/departments'), []);

  return (
    <Screen>
      <Title>Departments</Title>
      {departments.loading ? <LoadingState /> : null}
      {departments.error ? <ErrorState message={departments.error} onRetry={departments.reload} /> : null}
      {!departments.loading && (departments.data ?? []).length === 0 ? (
        <EmptyState message="No departments have been published yet." />
      ) : null}
      {(departments.data ?? []).map((item) => (
        <Card key={item.slug} onPress={() => router.push(`/departments/${item.slug}`)}>
          <Body>{item.name}</Body>
          <DemoBadge show={item.is_demo} />
          {item.summary ? <Muted>{item.summary}</Muted> : null}
        </Card>
      ))}
    </Screen>
  );
}
