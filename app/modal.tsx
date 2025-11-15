import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function ModalScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <ThemedView style={styles.container}>
      <LinearGradient
        colors={isDark ? ['#7c3aed', '#8b5cf6'] : ['#8b5cf6', '#a78bfa']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.iconContainer}>
        <IconSymbol name="calendar.badge.clock" size={48} color="#ffffff" />
      </LinearGradient>

      <ThemedText type="title" style={styles.title}>
        JunctionX 2025 Briefing
      </ThemedText>
      
      <ThemedText style={styles.body}>
        Official challenge packages, judging criteria, and mentor allocations will be published here 
        once the opening ceremony concludes.
      </ThemedText>
      
      <ThemedText style={styles.body}>
        Keep this modal open during team formation so you can add new information directly 
        to the template.
      </ThemedText>

      <ThemedView style={styles.infoBox}>
        <IconSymbol name="info.circle.fill" size={24} color="#3b82f6" />
        <ThemedText style={styles.infoText}>
          Need a reminder? Subscribe to the Telegram bot or click the button below to return 
          to the dashboard.
        </ThemedText>
      </ThemedView>

      <Link href="/" dismissTo asChild>
        <Pressable style={({ pressed }) => [
          styles.buttonContainer,
          pressed && styles.buttonPressed
        ]}>
          <LinearGradient
            colors={['#3b82f6', '#2563eb']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.button}>
            <IconSymbol name="house.fill" size={20} color="#ffffff" />
            <ThemedText style={styles.buttonText}>Return to Dashboard</ThemedText>
          </LinearGradient>
        </Pressable>
      </Link>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 20,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    textAlign: 'center',
    fontSize: 32,
    fontWeight: '800',
  },
  body: {
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 24,
    opacity: 0.85,
    paddingHorizontal: 8,
    fontWeight: '500',
  },
  infoBox: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    padding: 16,
    borderRadius: 16,
    marginTop: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.9,
  },
  buttonContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 12,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 32,
    paddingVertical: 16,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '700',
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
});