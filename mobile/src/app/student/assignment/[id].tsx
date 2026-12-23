import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { RequireStudent } from '@/components/require-student';
import { Body, Button, Card, ErrorState, Field, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet, apiSend } from '@/lib/api';
import { formatWhen } from '@/lib/format';

type AssignmentDetail = {
  id: string;
  title: string;
  instructions?: string | null;
  course: string;
  due_at: string;
  submission?: { body?: string | null; status: string } | null;
};

export default function AssignmentDetailScreen() {
  return (
    <RequireStudent>
      <AssignmentBody />
    </RequireStudent>
  );
}

function AssignmentBody() {
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const detail = useApi(() => apiGet<AssignmentDetail>(`/api/v1/student/assignments/${id}`), [id]);
  const [body, setBody] = useState('');
  const [message, setMessage] = useState('');

  if (detail.loading) {
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );
  }
  if (detail.error || !detail.data) {
    return (
      <Screen>
        <ErrorState message={detail.error || 'Assignment could not be loaded.'} onRetry={detail.reload} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>{detail.data.title}</Title>
      <Muted>
        {detail.data.course} · due {formatWhen(detail.data.due_at)}
      </Muted>
      <Body>{detail.data.instructions || 'Instructions have not been published yet.'}</Body>
      {detail.data.submission ? (
        <Card>
          <Muted>Current submission · {detail.data.submission.status}</Muted>
          <Body>{detail.data.submission.body}</Body>
        </Card>
      ) : null}
      <Field value={body} onChangeText={setBody} placeholder="Write your submission" multiline style={{ minHeight: 120 }} />
      {message ? <Muted>{message}</Muted> : null}
      <Button
        label="Submit"
        onPress={async () => {
          try {
            await apiSend(`/api/v1/student/assignments/${id}/submissions`, 'POST', { body });
            setMessage('Submission saved.');
            await detail.reload();
          } catch (err) {
            setMessage(err instanceof Error ? err.message : 'Submission failed.');
          }
        }}
      />
    </Screen>
  );
}
