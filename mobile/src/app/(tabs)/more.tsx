import { router } from 'expo-router';

import { Body, Card, Muted, Screen, Title } from '@/components/ui';
import { INSTITUTE_NAME, WEBSITE_URL } from '@/lib/config';

const LINKS = [
  { label: 'Departments', href: '/departments', note: 'Academic departments from the institute catalogue' },
  { label: 'Events', href: '/events', note: 'Published events and DEMO samples' },
  { label: 'Campus', href: '/campus', note: 'Campus notes from the website pages' },
  { label: 'Contact', href: '/contact', note: 'Published contact details, or a note if they are unpublished' },
  { label: 'About', href: '/about', note: 'Institute overview from the website pages' },
  { label: 'Admissions', href: '/admissions', note: 'Admissions notes. Official fees appear only when published' },
  { label: 'Search', href: '/search', note: 'Search programmes, departments, news, and events' },
  { label: 'Student portal', href: '/student', note: 'Sign in to view profile, attendance, and documents' },
] as const;

export default function MoreScreen() {
  return (
    <Screen>
      <Title>{INSTITUTE_NAME}</Title>
      <Muted>Phone app for the public website and student pages. The live website remains at {WEBSITE_URL}.</Muted>
      {LINKS.map((item) => (
        <Card key={item.href} onPress={() => router.push(item.href)}>
          <Body>{item.label}</Body>
          <Muted>{item.note}</Muted>
        </Card>
      ))}
    </Screen>
  );
}
