import { RequireStudent } from '@/components/require-student';
import { Body, Card, DemoBadge, EmptyState, ErrorState, Heading, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet } from '@/lib/api';
import { formatDay } from '@/lib/format';

export default function ExaminationsScreen() {
  return (
    <RequireStudent>
      <ExaminationsBody />
    </RequireStudent>
  );
}

function ExaminationsBody() {
  const exams = useApi(() => apiGet<{ id: string; exam: string; course: string; exam_date: string; is_demo: boolean }[]>('/api/v1/student/examinations'), []);
  const results = useApi(() => apiGet<{ id: string; sgpa: string; cgpa: string }[]>('/api/v1/student/results'), []);

  return (
    <Screen>
      <Title>Examinations</Title>
      {exams.loading ? <LoadingState /> : null}
      {exams.error ? <ErrorState message={exams.error} onRetry={exams.reload} /> : null}
      {!exams.loading && (exams.data ?? []).length === 0 ? <EmptyState message="No examinations are listed yet." /> : null}
      {(exams.data ?? []).map((item) => (
        <Card key={item.id}>
          <Body>
            {item.exam} · {item.course}
          </Body>
          <Muted>{formatDay(item.exam_date)}</Muted>
          <DemoBadge show={item.is_demo} />
        </Card>
      ))}
      <Heading>Published results</Heading>
      {(results.data ?? []).map((item) => (
        <Card key={item.id}>
          <Body>
            SGPA {item.sgpa} · CGPA {item.cgpa}
          </Body>
        </Card>
      ))}
    </Screen>
  );
}
