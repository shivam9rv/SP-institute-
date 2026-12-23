import { router, useLocalSearchParams } from 'expo-router';

import { Body, Card, DemoBadge, ErrorState, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet } from '@/lib/api';
import type { DepartmentItem, ProgrammeListItem } from '@/lib/types';

export default function DepartmentDetailScreen() {
  const { slug = '' } = useLocalSearchParams<{ slug: string }>();
  const page = useApi(async () => {
    const [departments, programmes] = await Promise.all([
      apiGet<DepartmentItem[]>('/api/v1/public/departments'),
      apiGet<ProgrammeListItem[]>('/api/v1/public/programmes'),
    ]);
    const department = departments.find((item) => item.slug === slug) ?? null;
    return { department, programmes: programmes.filter((item) => item.department === department?.name) };
  }, [slug]);

  if (page.loading) {
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );
  }
  if (page.error || !page.data?.department) {
    return (
      <Screen>
        <ErrorState message={page.error || 'This department could not be found.'} onRetry={page.reload} />
      </Screen>
    );
  }

  const { department, programmes } = page.data;
  return (
    <Screen>
      <Title>{department.name}</Title>
      <DemoBadge show={department.is_demo} />
      <Body>{department.summary || 'A summary for this department has not been published yet.'}</Body>
      <Muted>Programmes</Muted>
      {programmes.length === 0 ? <Body>No published programmes are listed for this department yet.</Body> : null}
      {programmes.map((item) => (
        <Card key={item.slug} onPress={() => router.push(`/programmes/${item.slug}`)}>
          <Body>{item.name}</Body>
          <DemoBadge show={item.is_demo} />
        </Card>
      ))}
    </Screen>
  );
}
