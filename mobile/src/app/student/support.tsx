import { useState } from 'react';

import { RequireStudent } from '@/components/require-student';
import { Body, Button, Card, EmptyState, ErrorState, Field, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet, apiSend } from '@/lib/api';

type Ticket = { id: string; subject: string; body: string; status: string };

export default function SupportScreen() {
  return (
    <RequireStudent>
      <SupportBody />
    </RequireStudent>
  );
}

function SupportBody() {
  const tickets = useApi(() => apiGet<Ticket[]>('/api/v1/student/support'), []);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [message, setMessage] = useState('');

  return (
    <Screen>
      <Title>Support</Title>
      <Card>
        <Field value={subject} onChangeText={setSubject} placeholder="Subject" />
        <Field value={body} onChangeText={setBody} placeholder="How can we help?" multiline style={{ minHeight: 90 }} />
        {message ? <Muted>{message}</Muted> : null}
        <Button
          label="Create ticket"
          onPress={async () => {
            try {
              await apiSend('/api/v1/student/support', 'POST', { subject, body });
              setSubject('');
              setBody('');
              setMessage('Ticket created.');
              await tickets.reload();
            } catch (err) {
              setMessage(err instanceof Error ? err.message : 'The ticket could not be created.');
            }
          }}
        />
      </Card>
      {tickets.loading ? <LoadingState /> : null}
      {tickets.error ? <ErrorState message={tickets.error} onRetry={tickets.reload} /> : null}
      {!tickets.loading && (tickets.data ?? []).length === 0 ? <EmptyState message="No support tickets yet." /> : null}
      {(tickets.data ?? []).map((ticket) => (
        <Card key={ticket.id}>
          <Body>
            {ticket.subject} · {ticket.status}
          </Body>
          <Muted>{ticket.body}</Muted>
        </Card>
      ))}
    </Screen>
  );
}
