import { useState } from 'react';

import { Body, Button, Card, ErrorState, Field, Heading, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet, apiSend } from '@/lib/api';
import { publishedText } from '@/lib/format';
import type { ContactPayload } from '@/lib/types';

export default function ContactScreen() {
  const contact = useApi(() => apiGet<ContactPayload>('/api/v1/public/contact'), []);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');

  return (
    <Screen>
      <Title>Contact</Title>
      {contact.loading ? <LoadingState /> : null}
      {contact.error ? <ErrorState message={contact.error} onRetry={contact.reload} /> : null}
      {contact.data ? (
        <Card>
          <Muted>Address</Muted>
          <Body>{publishedText(contact.data.address)}</Body>
          <Muted>Phone</Muted>
          <Body>{publishedText(contact.data.phone)}</Body>
          <Muted>Email</Muted>
          <Body>{publishedText(contact.data.email)}</Body>
        </Card>
      ) : null}
      {contact.data?.departments?.length ? (
        <Card>
          <Heading>Departments</Heading>
          {contact.data.departments.map((item) => (
            <Body key={item.name}>
              {item.name}: {publishedText(item.email)}
            </Body>
          ))}
        </Card>
      ) : null}
      <Card>
        <Heading>Send an enquiry</Heading>
        <Field value={fullName} onChangeText={setFullName} placeholder="Full name" />
        <Field value={email} onChangeText={setEmail} placeholder="Email" autoCapitalize="none" keyboardType="email-address" />
        <Field value={message} onChangeText={setMessage} placeholder="Message" multiline style={{ minHeight: 100 }} />
        {status ? <Muted>{status}</Muted> : null}
        <Button
          label="Send enquiry"
          onPress={async () => {
            setStatus('');
            try {
              await apiSend('/api/v1/public/contact', 'POST', {
                kind: 'general',
                full_name: fullName,
                email,
                message,
              });
              setStatus('Thank you. Your enquiry was received.');
              setFullName('');
              setEmail('');
              setMessage('');
            } catch (err) {
              setStatus(err instanceof Error ? err.message : 'The enquiry could not be sent.');
            }
          }}
        />
      </Card>
    </Screen>
  );
}
