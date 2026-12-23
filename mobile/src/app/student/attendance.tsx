import { RequireStudent } from '@/components/require-student';
import { Body, Card, DemoBadge, ErrorState, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet } from '@/lib/api';
import { formatDay } from '@/lib/format';

type Attendance = {
  summary: { course: string; code: string; percent: number; present: number; total: number }[];
  records: { date: string; course: string; topic?: string | null; status: string }[];
  is_demo: boolean;
};

export default function AttendanceScreen() {
  return (
    <RequireStudent>
      <AttendanceBody />
    </RequireStudent>
  );
}

function AttendanceBody() {
  const attendance = useApi(() => apiGet<Attendance>('/api/v1/student/attendance'), []);
  if (attendance.loading) {
    return (
      <Screen>
        <LoadingState label="Loading attendance…" />
      </Screen>
    );
  }
  if (attendance.error || !attendance.data) {
    return (
      <Screen>
        <ErrorState message={attendance.error || 'Attendance could not be loaded.'} onRetry={attendance.reload} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>Attendance</Title>
      <DemoBadge show={attendance.data.is_demo} />
      <Muted>This page is view only.</Muted>
      {attendance.data.summary.map((row) => (
        <Card key={row.code}>
          <Body>
            {row.course}: {row.percent}%
          </Body>
          <Muted>
            {row.present} of {row.total} sessions marked present or late
          </Muted>
        </Card>
      ))}
      {attendance.data.records.map((row, index) => (
        <Card key={`${row.date}-${index}`}>
          <Body>{row.course}</Body>
          <Muted>
            {formatDay(row.date)} · {row.status}
          </Muted>
          {row.topic ? <Muted>{row.topic}</Muted> : null}
        </Card>
      ))}
    </Screen>
  );
}
