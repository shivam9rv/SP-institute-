import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Fonts, Spacing } from '@/constants/theme';

export function Screen({
  children,
  scroll = true,
}: {
  children: ReactNode;
  scroll?: boolean;
}) {
  if (!scroll) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <View style={styles.body}>{children}</View>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Title({ children }: { children: ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Heading({ children }: { children: ReactNode }) {
  return <Text style={styles.heading}>{children}</Text>;
}

export function Body({ children }: { children: ReactNode }) {
  return <Text style={styles.bodyText}>{children}</Text>;
}

export function Muted({ children }: { children: ReactNode }) {
  return <Text style={styles.muted}>{children}</Text>;
}

export function DemoBadge({ show }: { show?: boolean | null }) {
  if (!show) return null;
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>DEMO</Text>
    </View>
  );
}

export function Card({ children, onPress }: { children: ReactNode; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
        {children}
      </Pressable>
    );
  }
  return <View style={styles.card}>{children}</View>;
}

export function Button({
  label,
  onPress,
  tone = 'navy',
  disabled,
}: {
  label: string;
  onPress: () => void;
  tone?: 'navy' | 'gold' | 'ghost';
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        tone === 'gold' && styles.buttonGold,
        tone === 'ghost' && styles.buttonGhost,
        (pressed || disabled) && styles.pressed,
      ]}>
      <Text style={[styles.buttonText, tone === 'gold' && styles.buttonTextGold, tone === 'ghost' && styles.buttonTextGhost]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Field(props: TextInputProps) {
  return <TextInput placeholderTextColor={Colors.blue} {...props} style={[styles.input, props.style]} />;
}

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={Colors.navy} />
      <Muted>{label}</Muted>
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Card>
      <Heading>Could not load this page</Heading>
      <Body>{message}</Body>
      {onRetry ? <Button label="Try again" onPress={onRetry} /> : null}
    </Card>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <Card>
      <Body>{message}</Body>
    </Card>
  );
}

export function HeroImage({ source }: { source: number }) {
  return <Image source={source} style={styles.hero} contentFit="cover" />;
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href as never} style={styles.link}>
      {children}
    </Link>
  );
}

export function Row({ children }: { children: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.cream },
  body: { flex: 1, padding: Spacing.three, gap: Spacing.three },
  scroll: { padding: Spacing.three, gap: Spacing.three, paddingBottom: Spacing.six },
  title: {
    fontFamily: Fonts?.serif,
    fontSize: 30,
    lineHeight: 36,
    color: Colors.navy,
  },
  heading: {
    fontFamily: Fonts?.serif,
    fontSize: 22,
    lineHeight: 28,
    color: Colors.navy,
  },
  bodyText: { fontSize: 16, lineHeight: 24, color: Colors.ink },
  muted: { fontSize: 14, lineHeight: 20, color: Colors.blue },
  badge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: Colors.gold,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginTop: 6,
  },
  badgeText: { color: Colors.gold, fontSize: 10, letterSpacing: 1.4, fontWeight: '700' },
  card: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.goldSoft,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  pressed: { opacity: 0.75 },
  button: {
    backgroundColor: Colors.navy,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  buttonGold: { backgroundColor: Colors.gold },
  buttonGhost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: Colors.gold },
  buttonText: { color: Colors.white, fontWeight: '600' },
  buttonTextGold: { color: Colors.navy },
  buttonTextGhost: { color: Colors.navy },
  input: {
    borderWidth: 1,
    borderColor: Colors.goldSoft,
    backgroundColor: Colors.white,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: Colors.ink,
  },
  center: { paddingVertical: 40, alignItems: 'center', gap: 12 },
  hero: { width: '100%', height: 180 },
  link: { color: Colors.blue, fontSize: 16, fontWeight: '600' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
});
