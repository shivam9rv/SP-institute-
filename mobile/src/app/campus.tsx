import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

import { Body, Card, DemoBadge, ErrorState, Heading, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet } from '@/lib/api';
import type { CmsPage } from '@/lib/types';

const photos = [
  { source: require('@/assets/images/campus/classroom.jpg'), alt: 'Illustrative classroom study' },
  { source: require('@/assets/images/campus/laboratory.jpg'), alt: 'Illustrative engineering laboratory' },
  { source: require('@/assets/images/campus/library.jpg'), alt: 'Illustrative library interior' },
  { source: require('@/assets/images/campus/campus-life.jpg'), alt: 'Illustrative campus walk' },
];

export default function CampusScreen() {
  const page = useApi(() => apiGet<CmsPage>('/api/v1/public/pages/campus'), []);

  return (
    <Screen>
      <Title>{page.data?.title || 'Campus'}</Title>
      {page.data?.is_placeholder ? (
        <>
          <DemoBadge show />
          <Muted>Campus notes still use DEMO or placeholder copy. Official facility details will replace these samples.</Muted>
        </>
      ) : null}
      {page.loading ? <LoadingState /> : null}
      {page.error ? <ErrorState message={page.error} onRetry={page.reload} /> : null}
      {(page.data?.sections ?? []).map((section) => (
        <Card key={`${section.heading}-${section.body}`}>
          <Heading>{section.heading || 'Campus'}</Heading>
          <Body>{section.body || 'This section has not been published yet.'}</Body>
        </Card>
      ))}
      <Card>
        <Heading>Campus gallery</Heading>
        <Muted>Illustrative photographs for the DEMO website. They are not official campus records.</Muted>
        {photos.map((item) => (
          <Image key={item.alt} source={item.source} style={styles.photo} contentFit="cover" accessibilityLabel={item.alt} />
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  photo: { width: '100%', height: 150 },
});
