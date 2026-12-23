import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RequireStudent } from '@/components/require-student';
import { Body, Button, Card, EmptyState, ErrorState, Field, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { apiGet, apiSend } from '@/lib/api';

const TYPES = [
  { id: 'bonafide', label: 'Bonafide certificate' },
  { id: 'transcript', label: 'Transcript' },
  { id: 'id_card', label: 'ID card' },
  { id: 'other', label: 'Other' },
];

type DocumentRow = { id: string; document_type: string; purpose?: string | null; status: string };

export default function DocumentsScreen() {
  return (
    <RequireStudent>
      <DocumentsBody />
    </RequireStudent>
  );
}

function DocumentsBody() {
  const docs = useApi(() => apiGet<DocumentRow[]>('/api/v1/student/documents'), []);
  const [documentType, setDocumentType] = useState('bonafide');
  const [purpose, setPurpose] = useState('');
  const [message, setMessage] = useState('');

  return (
    <Screen>
      <Title>Document requests</Title>
      <Card>
        <Muted>Choose a document type and send a request to the institute desk.</Muted>
        <View style={styles.types}>
          {TYPES.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => setDocumentType(item.id)}
              style={[styles.chip, documentType === item.id && styles.chipOn]}>
              <Text style={[styles.chipText, documentType === item.id && styles.chipTextOn]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
        <Field value={purpose} onChangeText={setPurpose} placeholder="Purpose" />
        {message ? <Muted>{message}</Muted> : null}
        <Button
          label="Request document"
          onPress={async () => {
            try {
              await apiSend('/api/v1/student/documents', 'POST', { document_type: documentType, purpose });
              setMessage('Document request submitted.');
              setPurpose('');
              await docs.reload();
            } catch (err) {
              setMessage(err instanceof Error ? err.message : 'The request could not be sent.');
            }
          }}
        />
      </Card>
      {docs.loading ? <LoadingState /> : null}
      {docs.error ? <ErrorState message={docs.error} onRetry={docs.reload} /> : null}
      {!docs.loading && (docs.data ?? []).length === 0 ? <EmptyState message="No document requests yet." /> : null}
      {(docs.data ?? []).map((item) => (
        <Card key={item.id}>
          <Body>
            {item.document_type.replace('_', ' ')} · {item.status}
          </Body>
          {item.purpose ? <Muted>{item.purpose}</Muted> : null}
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  types: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: Colors.goldSoft, paddingHorizontal: 10, paddingVertical: 6 },
  chipOn: { backgroundColor: Colors.navy, borderColor: Colors.navy },
  chipText: { color: Colors.navy },
  chipTextOn: { color: Colors.white },
});
