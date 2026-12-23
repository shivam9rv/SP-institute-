import { useState } from 'react';

import { RequireStudent } from '@/components/require-student';
import { Body, Button, Card, DemoBadge, ErrorState, Field, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet, apiSend } from '@/lib/api';
import { publishedText } from '@/lib/format';

type Profile = {
  student_id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  programme?: string | null;
  department?: string | null;
  is_demo: boolean;
};

export default function ProfileScreen() {
  return (
    <RequireStudent>
      <ProfileBody />
    </RequireStudent>
  );
}

function ProfileBody() {
  const profile = useApi(() => apiGet<Profile>('/api/v1/student/profile'), []);
  const [phone, setPhone] = useState<string | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  if (profile.loading) {
    return (
      <Screen>
        <LoadingState label="Loading profile…" />
      </Screen>
    );
  }
  if (profile.error || !profile.data) {
    return (
      <Screen>
        <ErrorState message={profile.error || 'Profile could not be loaded.'} onRetry={profile.reload} />
      </Screen>
    );
  }

  const data = profile.data;
  return (
    <Screen>
      <Title>Profile</Title>
      <DemoBadge show={data.is_demo} />
      <Card>
        <Muted>Student ID</Muted>
        <Body>{data.student_id}</Body>
        <Muted>Name</Muted>
        <Body>{data.full_name}</Body>
        <Muted>Email</Muted>
        <Body>{data.email}</Body>
        <Muted>Programme</Muted>
        <Body>{data.programme || 'Programme has not been published yet.'}</Body>
        <Muted>Department</Muted>
        <Body>{data.department || 'Department has not been published yet.'}</Body>
      </Card>
      <Card>
        <Muted>Phone and address can be updated here. Student ID and programme stay the same.</Muted>
        <Field
          value={phone ?? data.phone ?? ''}
          onChangeText={setPhone}
          placeholder="Phone"
          keyboardType="phone-pad"
        />
        <Field
          value={address ?? (data.address && !data.address.includes('placeholder') ? data.address : '')}
          onChangeText={setAddress}
          placeholder={publishedText(data.address) === data.address ? 'Address' : 'Address not published yet'}
        />
        {message ? <Muted>{message}</Muted> : null}
        <Button
          label="Save profile"
          onPress={async () => {
            try {
              await apiSend('/api/v1/student/profile', 'PATCH', {
                phone: phone ?? data.phone ?? '',
                address: address ?? data.address ?? '',
              });
              setMessage('Profile updated.');
              await profile.reload();
            } catch (err) {
              setMessage(err instanceof Error ? err.message : 'Profile could not be saved.');
            }
          }}
        />
      </Card>
    </Screen>
  );
}
