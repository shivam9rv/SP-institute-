import { router } from 'expo-router';
import { useState } from 'react';

import {
  Body,
  Button,
  Card,
  DemoBadge,
  ErrorState,
  Field,
  Heading,
  LoadingState,
  Muted,
  Screen,
  Title,
} from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet } from '@/lib/api';
import { useAuth } from '@/lib/auth';

const LINKS = [
  ['Profile', '/student/profile'],
  ['Attendance', '/student/attendance'],
  ['Documents', '/student/documents'],
  ['Academics', '/student/academics'],
  ['Assignments', '/student/assignments'],
  ['Examinations', '/student/examinations'],
  ['Fees', '/student/fees'],
  ['Library', '/student/library'],
  ['Notifications', '/student/notifications'],
  ['Support', '/student/support'],
] as const;

type Dashboard = {
  full_name: string;
  student_id: string;
  programme?: string | null;
  attendance_percent: number;
  upcoming_assignments: number;
  fee_due: string;
  unread_notifications: number;
  is_demo: boolean;
};

export default function StudentTab() {
  const { user, login, logout } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const dash = useApi(
    () => (user ? apiGet<Dashboard>('/api/v1/student/dashboard') : Promise.resolve(null as unknown as Dashboard)),
    [user?.id],
  );

  if (!user) {
    return (
      <Screen>
        <Title>Student login</Title>
        <Muted>Use your student ID or email. The same DEMO student account from the website works here.</Muted>
        <Card>
          <Muted>DEMO login: SPIT2026DEMO001 or zara.p@example.net / ChangeMeDemo!23</Muted>
          <Field
            value={identifier}
            onChangeText={setIdentifier}
            placeholder="Student ID or email"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Field value={password} onChangeText={setPassword} placeholder="Password" secureTextEntry />
          {error ? <Muted>{error}</Muted> : null}
          <Button
            label={busy ? 'Signing in…' : 'Sign in'}
            disabled={busy}
            onPress={async () => {
              setBusy(true);
              setError('');
              try {
                await login(identifier.trim(), password);
              } catch (err) {
                setError(err instanceof Error ? err.message : 'Login failed');
              } finally {
                setBusy(false);
              }
            }}
          />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>Welcome, {user.full_name}</Title>
      <DemoBadge show={user.is_demo} />
      {dash.loading ? <LoadingState label="Loading dashboard…" /> : null}
      {dash.error ? <ErrorState message={dash.error} onRetry={dash.reload} /> : null}
      {dash.data ? (
        <Card>
          <Muted>{dash.data.student_id}</Muted>
          <Body>{dash.data.programme}</Body>
          <Heading>{dash.data.attendance_percent}% attendance</Heading>
          <Muted>Open assignments: {dash.data.upcoming_assignments}</Muted>
          <Muted>Unread notifications: {dash.data.unread_notifications}</Muted>
          <Muted>
            Fee due: {dash.data.is_demo ? `DEMO ${dash.data.fee_due}` : dash.data.fee_due}. Official fees will be published
            by the institute.
          </Muted>
        </Card>
      ) : null}
      {LINKS.map(([label, href]) => (
        <Card key={href} onPress={() => router.push(href)}>
          <Body>{label}</Body>
        </Card>
      ))}
      <Button
        label="Sign out"
        tone="ghost"
        onPress={async () => {
          await logout();
        }}
      />
    </Screen>
  );
}
