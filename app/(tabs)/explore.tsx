import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Platform, StyleSheet, View } from 'react-native';

import { ExternalLink } from '@/components/external-link';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Collapsible } from '@/components/ui/collapsible';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabTwoScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#f3f4f6', dark: '#111827' }}
      headerImage={
        <View style={styles.headerContainer}>
          <LinearGradient
            colors={isDark ? ['#1e3a8a', '#1e40af'] : ['#3b82f6', '#2563eb']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.headerGradient}>
            <IconSymbol
              size={120}
              color="rgba(255, 255, 255, 0.3)"
              name="chevron.left.forwardslash.chevron.right"
              style={styles.headerIcon}
            />
          </LinearGradient>
        </View>
      }>
      
      <ThemedView style={styles.heroSection}>
        <LinearGradient
          colors={isDark ? ['#7c3aed', '#8b5cf6'] : ['#8b5cf6', '#a78bfa']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.titleIconContainer}>
          <IconSymbol name="sparkles" size={32} color="#ffffff" />
        </LinearGradient>
        <ThemedText
          type="title"
          style={{
            fontFamily: Fonts.rounded,
            fontSize: 36,
            fontWeight: '900',
          }}>
          Explore
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          This app includes sample code to help you get started
        </ThemedText>
      </ThemedView>

      <Collapsible title="File-based routing">
        <ThemedView style={styles.collapsibleContent}>
          <ThemedText style={styles.collapsibleText}>
            The layout in <ThemedText type="defaultSemiBold">app/(tabs)/_layout.tsx</ThemedText> sets up 
            the tab navigator.
          </ThemedText>
          <ExternalLink href="https://docs.expo.dev/router/introduction">
            <LinearGradient
              colors={['#3b82f6', '#2563eb']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.linkButton}>
              <ThemedText type="link" style={styles.linkText}>Learn more</ThemedText>
              <IconSymbol name="arrow.right" size={16} color="#ffffff" />
            </LinearGradient>
          </ExternalLink>
        </ThemedView>
      </Collapsible>

      <Collapsible title="Android, iOS and web support">
        <ThemedView style={styles.collapsibleContent}>
          <ThemedText style={styles.collapsibleText}>
            You can open this project on Android, iOS, and web. To open the web version, 
            press <ThemedText type="defaultSemiBold">w</ThemedText> in the terminal.
          </ThemedText>
        </ThemedView>
      </Collapsible>

      <Collapsible title="Images">
        <ThemedView style={styles.collapsibleContent}>
          <ThemedText style={styles.collapsibleText}>
            For static images, you can provide files for different screen densities using 
            <ThemedText type="defaultSemiBold">@2x</ThemedText> and{' '}
            <ThemedText type="defaultSemiBold">@3x</ThemedText> suffixes
          </ThemedText>
          <View style={styles.imageContainer}>
            <Image
              source={require('@/assets/images/react-logo.png')}
              style={styles.image}
            />
          </View>
          <ExternalLink href="https://reactnative.dev/docs/images">
            <LinearGradient
              colors={['#3b82f6', '#2563eb']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.linkButton}>
              <ThemedText type="link" style={styles.linkText}>Learn more</ThemedText>
              <IconSymbol name="arrow.right" size={16} color="#ffffff" />
            </LinearGradient>
          </ExternalLink>
        </ThemedView>
      </Collapsible>

      <Collapsible title="Light and dark mode">
        <ThemedView style={styles.collapsibleContent}>
          <ThemedText style={styles.collapsibleText}>
            This template has support for light and dark mode.{' '}
            The <ThemedText type="defaultSemiBold">useColorScheme()</ThemedText> hook allows you to 
            check the user's current color scheme and adjust UI colors accordingly.
          </ThemedText>
          <ExternalLink href="https://docs.expo.dev/develop/user-interface/color-themes/">
            <LinearGradient
              colors={['#3b82f6', '#2563eb']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.linkButton}>
              <ThemedText type="link" style={styles.linkText}>Learn more</ThemedText>
              <IconSymbol name="arrow.right" size={16} color="#ffffff" />
            </LinearGradient>
          </ExternalLink>
        </ThemedView>
      </Collapsible>

      <Collapsible title="Animations">
        <ThemedView style={styles.collapsibleContent}>
          <ThemedText style={styles.collapsibleText}>
            This template includes an animated component example.{' '}
            The <ThemedText type="defaultSemiBold">components/HelloWave.tsx</ThemedText> component 
            uses the powerful{' '}
            <ThemedText type="defaultSemiBold" style={{ fontFamily: Fonts.mono }}>
              react-native-reanimated
            </ThemedText>{' '}
            library to create a hand waving animation.
          </ThemedText>
          {Platform.select({
            ios: (
              <ThemedText style={styles.collapsibleText}>
                The <ThemedText type="defaultSemiBold">components/ParallaxScrollView.tsx</ThemedText>{' '}
                component provides a parallax effect for the header image.
              </ThemedText>
            ),
          })}
        </ThemedView>
      </Collapsible>

      <ThemedView style={styles.footer}>
        <LinearGradient
          colors={isDark ? ['#065f46', '#047857'] : ['#ecfdf5', '#d1fae5']}
          style={styles.footerCard}>
          <IconSymbol name="checkmark.seal.fill" size={40} color={isDark ? '#6ee7b7' : '#059669'} />
          <ThemedText style={[styles.footerTitle, { color: isDark ? '#6ee7b7' : '#059669' }]}>
            Ready to Get Started!
          </ThemedText>
          <ThemedText style={[styles.footerText, { color: isDark ? '#a7f3d0' : '#065f46' }]}>
            You can start building your app using these resources.
          </ThemedText>
        </LinearGradient>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    height: 240,
    width: '100%',
  },
  headerGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  headerIcon: {
    bottom: -20,
    left: -20,
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 12,
  },
  titleIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 24,
  },
  collapsibleContent: {
    gap: 16,
    paddingTop: 8,
  },
  collapsibleText: {
    lineHeight: 24,
    fontSize: 15,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 8,
  },
  linkText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  imageContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  image: {
    width: 100,
    height: 100,
  },
  footer: {
    marginTop: 32,
    marginBottom: 20,
  },
  footerCard: {
    padding: 28,
    borderRadius: 24,
    alignItems: 'center',
    gap: 12,
  },
  footerTitle: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
  footerText: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '600',
  },
});