import { RequireStudent } from '@/components/require-student';
import { Body, Button, Card, EmptyState, ErrorState, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet, apiSend } from '@/lib/api';

type Note = { id: string; title: string; body: string; read: boolean };

export default function NotificationsScreen() {
  return (
    <RequireStudent>
      <NotificationsBody />
    </RequireStudent>
  );
}

function NotificationsBody() {
  const notes = useApi(() => apiGet<Note[]>('/api/v1/student/notifications'), []);
  return (
    <Screen>
      <Title>Notifications</Title>
      {notes.loading ? <LoadingState /> : null}
      {notes.error ? <ErrorState message={notes.error} onRetry={notes.reload} /> : null}
      {!notes.loading && (notes.data ?? []).length === 0 ? <EmptyState message="No notifications yet." /> : null}
      {(notes.data ?? []).map((item) => (
        <Card key={item.id}>
          <Body>{item.title}</Body>
          <Muted>{item.body}</Muted>
          {!item.read ? (
            <Button
              label="Mark read"
              tone="ghost"
              onPress={async () => {
                await apiSend(`/api/v1/student/notifications/${item.id}/read`, 'POST');
                await notes.reload();
              }}
            />
          ) : (
            <Muted>Read</Muted>
          )}
        </Card>
      ))}
    </Screen>
  );
}
