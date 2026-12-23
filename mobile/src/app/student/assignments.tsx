import { router } from 'expo-router';

import { RequireStudent } from '@/components/require-student';
import { Body, Card, EmptyState, ErrorState, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet } from '@/lib/api';
import { formatWhen } from '@/lib/format';

type Assignment = { id: string; title: string; course: string; due_at: string; status: string };

export default function AssignmentsScreen() {
  return (
    <RequireStudent>
      <AssignmentsBody />
    </RequireStudent>
  );
}

function AssignmentsBody() {
  const assignments = useApi(() => apiGet<Assignment[]>('/api/v1/student/assignments'), []);
  return (
    <Screen>
      <Title>Assignments</Title>
      {assignments.loading ? <LoadingState /> : null}
      {assignments.error ? <ErrorState message={assignments.error} onRetry={assignments.reload} /> : null}
      {!assignments.loading && (assignments.data ?? []).length === 0 ? <EmptyState message="No assignments yet." /> : null}
      {(assignments.data ?? []).map((item) => (
        <Card key={item.id} onPress={() => router.push(`/student/assignment/${item.id}`)}>
          <Body>{item.title}</Body>
          <Muted>
            {item.course} · {item.status}
          </Muted>
          <Muted>Due {formatWhen(item.due_at)}</Muted>
        </Card>
      ))}
    </Screen>
  );
}
