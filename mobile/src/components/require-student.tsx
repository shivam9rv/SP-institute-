import { Redirect } from 'expo-router';
import { type ReactNode } from 'react';

import { LoadingState, Screen } from '@/components/ui';
import { useAuth } from '@/lib/auth';

export function RequireStudent({ children }: { children: ReactNode }) {
  const { ready, user } = useAuth();
  if (!ready) {
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );
  }
  if (!user) return <Redirect href="/student/login" />;
  return children;
}
