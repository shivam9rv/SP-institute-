import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { Colors } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/lib/auth';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { ready } = useAuth();

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.navy },
          headerTintColor: Colors.white,
          headerTitleStyle: { fontWeight: '600' },
          contentStyle: { backgroundColor: Colors.cream },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="programmes/[slug]" options={{ title: 'Programme' }} />
        <Stack.Screen name="departments/index" options={{ title: 'Departments' }} />
        <Stack.Screen name="departments/[slug]" options={{ title: 'Department' }} />
        <Stack.Screen name="news/[slug]" options={{ title: 'News' }} />
        <Stack.Screen name="events/index" options={{ title: 'Events' }} />
        <Stack.Screen name="events/[slug]" options={{ title: 'Event' }} />
        <Stack.Screen name="campus" options={{ title: 'Campus' }} />
        <Stack.Screen name="contact" options={{ title: 'Contact' }} />
        <Stack.Screen name="about" options={{ title: 'About' }} />
        <Stack.Screen name="admissions" options={{ title: 'Admissions' }} />
        <Stack.Screen name="search" options={{ title: 'Search' }} />
        <Stack.Screen name="student/login" options={{ title: 'Student login' }} />
        <Stack.Screen name="student/profile" options={{ title: 'Profile' }} />
        <Stack.Screen name="student/attendance" options={{ title: 'Attendance' }} />
        <Stack.Screen name="student/documents" options={{ title: 'Documents' }} />
        <Stack.Screen name="student/academics" options={{ title: 'Academics' }} />
        <Stack.Screen name="student/assignments" options={{ title: 'Assignments' }} />
        <Stack.Screen name="student/assignment/[id]" options={{ title: 'Assignment' }} />
        <Stack.Screen name="student/examinations" options={{ title: 'Examinations' }} />
        <Stack.Screen name="student/fees" options={{ title: 'Fees' }} />
        <Stack.Screen name="student/library" options={{ title: 'Library' }} />
        <Stack.Screen name="student/notifications" options={{ title: 'Notifications' }} />
        <Stack.Screen name="student/support" options={{ title: 'Support' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}
