import { useLocalSearchParams } from 'expo-router';

import { Body, Card, DemoBadge, ErrorState, Heading, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet } from '@/lib/api';
import { labelize } from '@/lib/format';
import type { ProgrammeDetail } from '@/lib/types';

export default function ProgrammeDetailScreen() {
  const { slug = '' } = useLocalSearchParams<{ slug: string }>();
  const programme = useApi(() => apiGet<ProgrammeDetail>(`/api/v1/public/programmes/${slug}`), [slug]);

  if (programme.loading) {
    return (
      <Screen>
        <LoadingState label="Loading programme…" />
      </Screen>
    );
  }
  if (programme.error || !programme.data) {
    return (
      <Screen>
        <ErrorState message={programme.error || 'This programme could not be loaded.'} onRetry={programme.reload} />
      </Screen>
    );
  }

  const item = programme.data;
  return (
    <Screen>
      <Muted>{item.level}</Muted>
      <Title>{item.name}</Title>
      <DemoBadge show={item.is_demo} />
      <Body>{item.overview || 'An overview for this programme has not been published yet.'}</Body>
      <Card>
        <Muted>Department</Muted>
        <Body>{item.department}</Body>
      </Card>
      <Card>
        <Muted>Duration</Muted>
        <Body>{item.duration_months} months</Body>
      </Card>
      <Card>
        <Muted>Study mode</Muted>
        <Body>{labelize(item.study_mode)}</Body>
      </Card>
      <Card>
        <Muted>Eligibility</Muted>
        <Body>{item.eligibility_summary || 'Eligibility details have not been published yet.'}</Body>
      </Card>
      {item.is_demo ? (
        <Heading>This is a DEMO programme used to show the catalogue. It is not an official course offering.</Heading>
      ) : null}
    </Screen>
  );
}
