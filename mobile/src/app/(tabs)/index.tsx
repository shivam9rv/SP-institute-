import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Body, Button, Card, DemoBadge, ErrorState, Heading, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { apiGet } from '@/lib/api';
import { INSTITUTE_NAME } from '@/lib/config';
import { formatWhen } from '@/lib/format';
import type { HomePayload } from '@/lib/types';

const campusHero = require('@/assets/images/campus/campus-hero.jpg');
const classroom = require('@/assets/images/campus/classroom.jpg');

export default function HomeScreen() {
  const home = useApi(() => apiGet<HomePayload>('/api/v1/public/home'), []);

  if (home.loading) {
    return (
      <Screen>
        <LoadingState label="Loading institute home…" />
      </Screen>
    );
  }
  if (home.error || !home.data) {
    return (
      <Screen>
        <ErrorState message={home.error || 'The home page could not be loaded from the API.'} onRetry={home.reload} />
      </Screen>
    );
  }

  const data = home.data;
  const announcement = data.announcements[0];

  return (
    <Screen>
      <View style={styles.hero}>
        <Image source={campusHero} style={StyleSheet.absoluteFill} contentFit="cover" />
        <View style={styles.heroShade} />
        <Text style={styles.kicker}>{INSTITUTE_NAME}</Text>
        <Text style={styles.heroTitle}>{data.hero.headline}</Text>
        {data.hero.body ? <Text style={styles.heroBody}>{data.hero.body}</Text> : null}
        <View style={styles.heroActions}>
          <Button label="Explore programmes" onPress={() => router.push('/programmes')} />
          <Button label="Student login" tone="gold" onPress={() => router.push('/student')} />
        </View>
      </View>

      {announcement ? (
        <Card>
          <Muted>Announcement</Muted>
          <Body>{announcement.title}</Body>
          <DemoBadge show={announcement.is_demo} />
        </Card>
      ) : null}

      <Card>
        <Muted>Introduction</Muted>
        <Heading>{data.introduction?.heading || INSTITUTE_NAME}</Heading>
        <Body>{data.introduction?.body || 'Official introduction copy has not been published yet.'}</Body>
        <Image source={classroom} style={styles.photo} contentFit="cover" />
        <Muted>Illustrative photograph for the DEMO website. It is not an official campus record.</Muted>
      </Card>

      <Heading>Programmes</Heading>
      {data.programmes.map((item) => (
        <Card key={item.slug} onPress={() => router.push(`/programmes/${item.slug}`)}>
          <Muted>{item.level}</Muted>
          <Title>{item.name}</Title>
          <DemoBadge show={item.is_demo} />
        </Card>
      ))}
      <Button label="View all programmes" tone="ghost" onPress={() => router.push('/programmes')} />

      <Heading>Departments</Heading>
      {data.departments.map((item) => (
        <Card key={item.slug} onPress={() => router.push(`/departments/${item.slug}`)}>
          <Body>{item.name}</Body>
          <DemoBadge show={item.is_demo} />
        </Card>
      ))}
      <Button label="View departments" tone="ghost" onPress={() => router.push('/departments')} />

      {data.why_choose ? (
        <Card>
          <Heading>{data.why_choose.heading}</Heading>
          <Body>{data.why_choose.body}</Body>
        </Card>
      ) : null}

      {data.research ? (
        <Card>
          <Heading>{data.research.heading}</Heading>
          <Body>{data.research.body}</Body>
        </Card>
      ) : null}

      {data.campus_life ? (
        <Card onPress={() => router.push('/campus')}>
          <Heading>{data.campus_life.heading}</Heading>
          <Body>{data.campus_life.body}</Body>
        </Card>
      ) : null}

      <Heading>News</Heading>
      {data.news.map((item) => (
        <Card key={item.slug} onPress={() => router.push(`/news/${item.slug}`)}>
          <Body>{item.title}</Body>
          <DemoBadge show={item.is_demo} />
          {item.excerpt ? <Muted>{item.excerpt}</Muted> : null}
        </Card>
      ))}

      <Heading>Events</Heading>
      {data.events.map((item) => (
        <Card key={item.slug} onPress={() => router.push(`/events/${item.slug}`)}>
          <Body>{item.title}</Body>
          <DemoBadge show={item.is_demo} />
          <Muted>{formatWhen(item.starts_at)}</Muted>
        </Card>
      ))}
      <Button label="View all events" tone="ghost" onPress={() => router.push('/events')} />

      {data.admission_announcement ? (
        <Card>
          <Heading>{data.admission_announcement.heading}</Heading>
          <Body>{data.admission_announcement.body}</Body>
          <Button label="Admissions" onPress={() => router.push('/admissions')} />
        </Card>
      ) : null}

      <Card>
        <Muted>
          Official history, leadership, accreditation, fees, and placement figures will appear when the institute publishes
          them. Sample records are labelled DEMO.
        </Muted>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    minHeight: 280,
    padding: Spacing.four,
    justifyContent: 'flex-end',
    gap: Spacing.two,
    overflow: 'hidden',
    backgroundColor: Colors.navy,
  },
  heroShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(7, 21, 38, 0.72)',
  },
  kicker: { color: Colors.gold, letterSpacing: 1.6, textTransform: 'uppercase', fontSize: 12 },
  heroTitle: { color: Colors.white, fontSize: 28, lineHeight: 34, fontWeight: '600' },
  heroBody: { color: 'rgba(255,255,255,0.9)', fontSize: 15, lineHeight: 22 },
  heroActions: { gap: Spacing.two, marginTop: Spacing.two },
  photo: { width: '100%', height: 160, marginTop: Spacing.two },
});
