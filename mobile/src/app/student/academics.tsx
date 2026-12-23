import { RequireStudent } from '@/components/require-student';
import { Body, Card, DemoBadge, ErrorState, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet } from '@/lib/api';

type Academics = {
  programme?: string | null;
  department?: string | null;
  courses: { code: string; name: string; credits?: string | null; is_demo: boolean }[];
  is_demo: boolean;
};

export default function AcademicsScreen() {
  return (
    <RequireStudent>
      <AcademicsBody />
    </RequireStudent>
  );
}

function AcademicsBody() {
  const academics = useApi(() => apiGet<Academics>('/api/v1/student/academics'), []);
  if (academics.loading) {
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );
  }
  if (academics.error || !academics.data) {
    return (
      <Screen>
        <ErrorState message={academics.error || 'Academics could not be loaded.'} onRetry={academics.reload} />
      </Screen>
    );
  }
  return (
    <Screen>
      <Title>Academics</Title>
      <DemoBadge show={academics.data.is_demo} />
      <Body>{academics.data.programme}</Body>
      <Muted>{academics.data.department}</Muted>
      {academics.data.courses.map((course) => (
        <Card key={course.code}>
          <Body>
            {course.code} · {course.name}
          </Body>
          <DemoBadge show={course.is_demo} />
        </Card>
      ))}
    </Screen>
  );
}
