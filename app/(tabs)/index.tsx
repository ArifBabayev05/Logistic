import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Dimensions, ScrollView, StyleSheet, View } from 'react-native';

import { checkHealth } from '@/api/health';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';

const { width } = Dimensions.get('window');
// Planşet üçün eni 768px-dən yuxarı hesablayaq
const isTablet = width > 768; 

// Mövcud data strukturunda dəyişiklik edilməyib
const stats = [
  { label: 'Today\'s Orders', value: '247', change: '+12%', icon: 'chart.bar.fill' as const, colors: ['#6366f1', '#4f46e5'] as const },
  { label: 'Revenue', value: '$38.5K', change: '+8%', icon: 'chart.line.uptrend.xyaxis' as const, colors: ['#8b5cf6', '#7c3aed'] as const },
  { label: 'Active Orders', value: '156', change: '+5%', icon: 'chart.bar.fill' as const, colors: ['#10b981', '#059669'] as const },
  { label: 'Completed', value: '91', change: '---', icon: 'chart.line.uptrend.xyaxis' as const, colors: ['#06b6d4', '#0891b2'] as const },
];

const quickActions = [
  {
    title: 'Predictions',
    description: 'View risk analysis',
    icon: 'chart.bar.fill' as const,
    colors: ['#6366f1', '#4f46e5'] as const,
    route: '/(tabs)/predictions' as const,
  },
  {
    title: 'Substitutions',
    description: 'Manage alternatives',
    icon: 'arrow.triangle.swap' as const,
    colors: ['#8b5cf6', '#7c3aed'] as const,
    route: '/(tabs)/substitutions' as const,
  },

  {
    title: 'Metrics',
    description: 'Performance data',
    icon: 'chart.line.uptrend.xyaxis' as const,
    colors: ['#f59e0b', '#d97706'] as const,
    route: '/(tabs)/metrics' as const,
  },
];

const recentActivity = [
  {
    title: 'High risk delivery detected',
    time: '2 min ago',
    icon: 'exclamationmark.triangle.fill' as const,
    color: '#f97316',
  },
  {
    title: 'Customer called about delay',
    time: '7 min ago',
    icon: 'phone.fill' as const,
    color: '#6366f1',
  },
  {
    title: 'Substitution confirmed',
    time: '12 min ago',
    icon: 'checkmark.circle.fill' as const,
    color: '#10b981',
  },
];

const upcomingDeliveries = [
  {
    id: 'DEL-2847',
    status: 'On Time' as const,
    eta: '10:30 AM',
    items: '12 items',
    delayRisk: '15%',
    missingRisk: '8%',
  },
  {
    id: 'DEL-2848',
    status: 'At Risk' as const,
    eta: '11:45 AM',
    items: '9 items',
    delayRisk: '32%',
    missingRisk: '14%',
  },
  {
    id: 'DEL-2850',
    status: 'Monitoring' as const,
    eta: '12:20 PM',
    items: '18 items',
    delayRisk: '22%',
    missingRisk: '5%',
  },
];

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Check API health (used for small status pill)
  const { data: healthData, isLoading: isLoadingHealth } = useQuery({
    queryKey: ['health'],
    queryFn: checkHealth,
    refetchInterval: 30000,
  });

  const todayRisk = 32;

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <ThemedText type="title" style={styles.title}>
              Good Morning
            </ThemedText>
            <ThemedText style={styles.subtitle}>Restaurant dashboard</ThemedText>
          </View>

          {/* Small health status pill */}
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: isDark ? '#020617' : '#ffffff',
                borderColor: healthData?.dataLoaded
                  ? isDark
                    ? '#16a34a'
                    : '#bbf7d0'
                  : isDark
                    ? '#991b1b'
                    : '#fee2e2',
              },
            ]}>
            {isLoadingHealth ? (
              <ActivityIndicator size="small" color={isDark ? '#818cf8' : '#6366f1'} />
            ) : (
              <View style={styles.statusContent}>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: healthData?.dataLoaded ? '#22c55e' : '#ef4444',
                    },
                  ]}
                />
                <ThemedText style={styles.statusText}>
                  {healthData?.dataLoaded ? 'Online' : 'Offline'}
                </ThemedText>
              </View>
            )}
          </View>
        </View>

        {/* Today’s Delivery Risk card */}
        <View
          style={[
            styles.riskCard,
            {
              backgroundColor: isDark ? '#020617' : '#0f172a',
              borderColor: isDark ? '#111827' : '#0f172a',
            },
          ]}>
          <ThemedText style={styles.riskTitle}>Today&apos;s Delivery Risk</ThemedText>

          <View style={styles.riskRow}>
            <LinearGradient
              colors={['#f97316', '#facc15'] as const}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.riskGaugeOuter}>
              <View
                style={[
                  styles.riskGaugeInner,
                  { backgroundColor: isDark ? '#020617' : '#020617' },
                ]}>
                <ThemedText style={styles.riskValue}>{todayRisk}%</ThemedText>
                <ThemedText style={styles.riskLabel}>Risk</ThemedText>
              </View>
            </LinearGradient>

            <View style={styles.riskDetails}>
              <ThemedText style={styles.riskDescription}>
                Based on stock, supplier reliability &amp; route delays
              </ThemedText>
              <View style={styles.riskChipsRow}>
                <View style={[styles.riskChip, { backgroundColor: '#22c55e20' }]}>
                  <View style={[styles.chipDot, { backgroundColor: '#22c55e' }]} />
                  <ThemedText style={styles.riskChipText}>Most routes stable</ThemedText>
                </View>
                <View style={[styles.riskChip, { backgroundColor: '#f9731620' }]}>
                  <View style={[styles.chipDot, { backgroundColor: '#f97316' }]} />
                  <ThemedText style={styles.riskChipText}>Some delays expected</ThemedText>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Upcoming Deliveries */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Upcoming Deliveries</ThemedText>

          {upcomingDeliveries.map((delivery, index) => {
            const isAtRisk = delivery.status === 'At Risk';
            const isOnTime = delivery.status === 'On Time';

            return (
              <View
                key={delivery.id}
                style={[
                  styles.deliveryCard,
                  {
                    backgroundColor: isDark ? '#020617' : '#020617',
                    borderColor: isDark ? '#111827' : '#111827',
                  },
                  index === 0 && styles.deliveryCardFirst,
                ]}>
                <View style={styles.deliveryHeader}>
                  <View>
                    <ThemedText style={styles.deliveryId}>{delivery.id}</ThemedText>
                    <ThemedText style={styles.deliveryEta}>ETA: {delivery.eta}</ThemedText>
                    <ThemedText style={styles.deliveryItems}>{delivery.items}</ThemedText>
                  </View>

                  <View
                    style={[
                      styles.deliveryStatusPill,
                      isOnTime && { backgroundColor: '#22c55e30' },
                      isAtRisk && { backgroundColor: '#f9731630' },
                      !isOnTime && !isAtRisk && { backgroundColor: '#0ea5e930' },
                    ]}>
                    <View
                      style={[
                        styles.statusDot,
                        isOnTime && { backgroundColor: '#22c55e' },
                        isAtRisk && { backgroundColor: '#f97316' },
                        !isOnTime && !isAtRisk && { backgroundColor: '#0ea5e9' },
                      ]}
                    />
                    <ThemedText style={styles.deliveryStatusText}>{delivery.status}</ThemedText>
                  </View>
                </View>

                <View style={styles.deliveryStatsRow}>
                  <View style={styles.deliveryStat}>
                    <ThemedText style={styles.deliveryStatLabel}>Delay Risk</ThemedText>
                    <ThemedText style={styles.deliveryStatValue}>{delivery.delayRisk}</ThemedText>
                  </View>
                  <View style={styles.deliveryStat}>
                    <ThemedText style={styles.deliveryStatLabel}>Missing Items</ThemedText>
                    <ThemedText style={styles.deliveryStatValue}>{delivery.missingRisk}</ThemedText>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Recent Activity</ThemedText>
          <View
            style={[
              styles.activityCard,
              {
                backgroundColor: isDark ? '#020617' : '#020617',
                borderColor: isDark ? '#111827' : '#111827',
              },
            ]}>
            {recentActivity.map((activity, index) => (
              <View
                key={index}
                style={[
                  styles.activityItem,
                  index < recentActivity.length - 1 && styles.activityItemBorder,
                  { borderColor: isDark ? '#111827' : '#111827' },
                ]}>
                <View
                  style={[
                    styles.activityIconContainer,
                    { backgroundColor: `${activity.color}22` },
                  ]}>
                  <IconSymbol name={activity.icon} size={18} color={activity.color} />
                </View>
                <View style={styles.activityContent}>
                  <ThemedText style={styles.activityTitle}>{activity.title}</ThemedText>
                  <ThemedText style={styles.activityTime}>{activity.time}</ThemedText>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: width < 400 ? 16 : 20,
    paddingBottom: 80,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
    gap: 12,
  },
  headerTextContainer: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: width < 400 ? 24 : 32,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: width < 400 ? 13 : 15,
    opacity: 0.6,
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  statusContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  // Risk card
  riskCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    marginBottom: 24,
  },
  riskTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
    color: '#e5e7eb',
  },
  riskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  riskGaugeOuter: {
    width: 130,
    height: 130,
    borderRadius: 65,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  riskGaugeInner: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  riskValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#e5e7eb',
  },
  riskLabel: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 4,
  },
  riskDetails: {
    flex: 1,
    gap: 12,
  },
  riskDescription: {
    fontSize: 13,
    color: '#9ca3af',
    lineHeight: 18,
  },
  riskChipsRow: {
    gap: 8,
  },
  riskChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  chipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  riskChipText: {
    fontSize: 12,
    color: '#e5e7eb',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  seeAllText: {
    fontSize: 14,
    color: '#6366f1',
    fontWeight: '600',
  },
  // Upcoming deliveries
  deliveryCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  deliveryCardFirst: {
    marginTop: 8,
  },
  deliveryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  deliveryId: {
    fontSize: 14,
    fontWeight: '600',
    color: '#e5e7eb',
  },
  deliveryEta: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  deliveryItems: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  deliveryStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  deliveryStatusText: {
    fontSize: 12,
    color: '#e5e7eb',
    fontWeight: '600',
  },
  deliveryStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  deliveryStat: {
    gap: 2,
  },
  deliveryStatLabel: {
    fontSize: 11,
    color: '#6b7280',
  },
  deliveryStatValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#e5e7eb',
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  activityCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  activityItemBorder: {
    borderBottomWidth: 1,
  },
  activityIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityContent: {
    flex: 1,
    gap: 4,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  activityTime: {
    fontSize: 12,
    opacity: 0.5,
  },
  ctaCard: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  ctaGradient: {
    padding: 24,
  },
  ctaContent: {
    alignItems: 'center',
    gap: 12,
  },
  ctaTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
    textAlign: 'center',
  },
  ctaDescription: {
    fontSize: 14,
    color: '#ffffff',
    opacity: 0.9,
    textAlign: 'center',
    lineHeight: 20,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  ctaButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6366f1',
  },
  micFab: {
    position: 'absolute',
    right: 24,
    bottom: 32,
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: 'hidden',
  },
  micFabGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
})