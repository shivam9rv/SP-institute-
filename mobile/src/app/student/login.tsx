import { Redirect } from 'expo-router';

import StudentTab from '@/app/(tabs)/student';
import { useAuth } from '@/lib/auth';

export default function StudentLoginScreen() {
  const { user } = useAuth();
  if (user) return <Redirect href="/student" />;
  return <StudentTab />;
}
