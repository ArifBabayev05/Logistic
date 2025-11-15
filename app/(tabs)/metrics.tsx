import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Dimensions, ScrollView, StyleSheet, View } from 'react-native';

import { getMetricsSummary, getTopProducts } from '@/api/metrics';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';

const { width } = Dimensions.get('window');
const isTablet = width > 768;

interface MetricCard {
  title: string;
  value: string;
  description?: string;
  icon: any;
  gradientColors: readonly [string, string];
}

// This would be fetched from API - for now it's empty/placeholder
const chartData: Array<{ label: string; value: number }> = [];

function SimpleBarChart() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  // Don't render if no data
  if (!chartData || chartData.length === 0) {
    return null;
  }

  const maxValue = Math.max(...chartData.map((d) => d.value));

  return (
    <View
      style={[
        styles.chartCard,
        {
          borderColor: isDark ? '#334155' : '#e2e8f0',
          backgroundColor: isDark ? '#1e293b' : '#ffffff',
        },
      ]}>
      <View style={styles.chartHeader}>
        <View style={styles.chartHeaderLeft}>
          <View style={styles.chartIconContainer}>
            <LinearGradient
              colors={['#6366f1', '#8b5cf6'] as const}
              style={styles.chartIcon}>
              <IconSymbol name="chart.bar.fill" size={20} color="#ffffff" />
            </LinearGradient>
          </View>
          <ThemedText style={styles.chartTitle}>Weekly Activity</ThemedText>
        </View>
      </View>
      <View style={styles.chart}>
        {chartData.map((item, index) => (
          <View key={index} style={styles.barContainer}>
            <View style={styles.barWrapper}>
              <LinearGradient
                colors={['#6366f1', '#8b5cf6'] as const}
                start={{ x: 0, y: 1 }}
                end={{ x: 0, y: 0 }}
                style={[
                  styles.bar,
                  {
                    height: `${(item.value / maxValue) * 100}%`,
                  },
                ]}
              />
            </View>
            <ThemedText style={styles.barLabel}>{item.label}</ThemedText>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function MetricsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Fetch metrics summary from API
  const { data: metricsData, isLoading, error } = useQuery({
    queryKey: ['metrics', 'summary'],
    queryFn: () => getMetricsSummary(),
  });

  // Fetch top products
  const { data: topProductsByOrders } = useQuery({
    queryKey: ['top-products', 'orders'],
    queryFn: () => getTopProducts(10, 'orders'),
  });

  const { data: topProductsByShortage } = useQuery({
    queryKey: ['top-products', 'shortage'],
    queryFn: () => getTopProducts(10, 'shortage'),
  });

  // Transform API data to metric cards
  const metrics: MetricCard[] = metricsData
    ? [
        {
          title: 'Total Sales',
          value: metricsData.totalSalesRows.toLocaleString(),
          description: 'Sales rows in dataset',
          icon: 'chart.bar.fill' as const,
          gradientColors: ['#6366f1', '#4f46e5'] as const,
        },
        {
          title: 'Products with Shortage',
          value: metricsData.productsWithAnyShortage.toString(),
          description: 'Experienced shortages',
          icon: 'exclamationmark.triangle.fill' as const,
          gradientColors: ['#ef4444', '#dc2626'] as const,
        },
        {
          title: 'Unique Products',
          value: metricsData.uniqueProductsInSales.toLocaleString(),
          description: 'In sales data',
          icon: 'cube.box.fill' as const,
          gradientColors: ['#10b981', '#059669'] as const,
        },
        {
          title: 'Total Customers',
          value: metricsData.uniqueCustomers.toLocaleString(),
          description: 'Unique customers',
          icon: 'person.badge.plus.fill' as const,
          gradientColors: ['#f59e0b', '#d97706'] as const,
        },
        {
          title: 'Catalog Products',
          value: metricsData.totalProductsInCatalog.toLocaleString(),
          description: 'Products in catalog',
          icon: 'cube.box.fill' as const,
          gradientColors: ['#8b5cf6', '#7c3aed'] as const,
        },
        {
          title: 'Replacements',
          value: metricsData.totalReplacementRows.toLocaleString(),
          description: 'Replacement records',
          icon: 'arrow.triangle.swap' as const,
          gradientColors: ['#ec4899', '#db2777'] as const,
        },
      ]
    : [];

  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={isDark ? '#818cf8' : '#6366f1'} />
          <ThemedText style={styles.loadingText}>Loading metrics...</ThemedText>
        </View>
      </ThemedView>
    );
  }

  if (error) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.errorContainer}>
          <View style={styles.errorIconContainer}>
            <IconSymbol name="exclamationmark.triangle.fill" size={48} color="#ef4444" />
          </View>
          <ThemedText type="subtitle" style={styles.errorTitle}>
            Error Loading Metrics
          </ThemedText>
          <ThemedText style={styles.errorText}>
            {error instanceof Error ? error.message : 'Failed to load metrics'}
          </ThemedText>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.headerIconContainer}>
              <LinearGradient
                colors={['#ec4899', '#db2777']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.headerIconGradient}>
                <IconSymbol name="chart.line.uptrend.xyaxis" size={24} color="#ffffff" />
              </LinearGradient>
            </View>
            <View style={styles.headerText}>
              <ThemedText type="title" style={styles.title}>
                Metrics
              </ThemedText>
              <ThemedText style={styles.subtitle}>
                Performance insights and analytics
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Metrics Grid */}
        <View style={styles.metricsGrid}>
          {metrics.map((metric, index) => (
            <View
              key={index}
              style={[
                styles.metricCard,
                {
                  backgroundColor: isDark ? '#1e293b' : '#ffffff',
                  borderColor: isDark ? '#334155' : '#e2e8f0',
                },
              ]}>
              <LinearGradient
                colors={metric.gradientColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.metricIconGradient}>
                <IconSymbol name={metric.icon} size={22} color="#ffffff" />
              </LinearGradient>
              <View style={styles.metricContent}>
                <ThemedText style={styles.metricTitle}>{metric.title}</ThemedText>
                <ThemedText style={styles.metricValue}>{metric.value}</ThemedText>
                {metric.description && (
                  <ThemedText style={styles.metricDescription}>{metric.description}</ThemedText>
                )}
              </View>
            </View>
          ))}
        </View>

        {/* Chart Section */}
        <SimpleBarChart />

        {/* Top Products by Orders */}
        {topProductsByOrders && topProductsByOrders.products && topProductsByOrders.products.length > 0 && (
          <View
            style={[
              styles.listCard,
              {
                borderColor: isDark ? '#334155' : '#e2e8f0',
                backgroundColor: isDark ? '#1e293b' : '#ffffff',
              },
            ]}>
            <View style={styles.listHeader}>
              <View style={styles.listIconContainer}>
                <LinearGradient
                  colors={['#10b981', '#059669'] as const}
                  style={styles.listIcon}>
                  <IconSymbol name="cube.box.fill" size={20} color="#ffffff" />
                </LinearGradient>
              </View>
              <ThemedText style={styles.listTitle}>Top Products by Orders</ThemedText>
            </View>
            <View style={styles.listItems}>
              {topProductsByOrders.products.slice(0, 5).map((product, index) => (
                <View
                  key={product.productCode}
                  style={[
                    styles.listItem,
                    index < 4 && styles.listItemBorder,
                    { borderColor: isDark ? '#334155' : '#e2e8f0' },
                  ]}>
                  <View style={[styles.rankBadge, { backgroundColor: isDark ? '#334155' : '#f1f5f9' }]}>
                    <ThemedText style={styles.rankText}>{index + 1}</ThemedText>
                  </View>
                  <View style={styles.listItemContent}>
                    <ThemedText style={styles.listItemName}>{product.displayName}</ThemedText>
                    <ThemedText style={styles.listItemValue}>
                      {product.value.toLocaleString()} orders
                    </ThemedText>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Top Products by Shortage */}
        {topProductsByShortage && topProductsByShortage.products && topProductsByShortage.products.length > 0 && (
          <View
            style={[
              styles.listCard,
              {
                borderColor: isDark ? '#334155' : '#e2e8f0',
                backgroundColor: isDark ? '#1e293b' : '#ffffff',
              },
            ]}>
            <View style={styles.listHeader}>
              <View style={styles.listIconContainer}>
                <LinearGradient
                  colors={['#ef4444', '#dc2626'] as const}
                  style={styles.listIcon}>
                  <IconSymbol name="exclamationmark.triangle.fill" size={20} color="#ffffff" />
                </LinearGradient>
              </View>
              <ThemedText style={styles.listTitle}>Top Products by Shortage</ThemedText>
            </View>
            <View style={styles.listItems}>
              {topProductsByShortage.products.slice(0, 5).map((product, index) => (
                <View
                  key={product.productCode}
                  style={[
                    styles.listItem,
                    index < 4 && styles.listItemBorder,
                    { borderColor: isDark ? '#334155' : '#e2e8f0' },
                  ]}>
                  <View style={[styles.rankBadge, { backgroundColor: isDark ? '#334155' : '#f1f5f9' }]}>
                    <ThemedText style={styles.rankText}>{index + 1}</ThemedText>
                  </View>
                  <View style={styles.listItemContent}>
                    <ThemedText style={styles.listItemName}>{product.displayName}</ThemedText>
                    <ThemedText style={styles.listItemValue}>
                      {product.value.toLocaleString()} shortages
                    </ThemedText>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Summary Card */}
        {metricsData && (
          <View
            style={[
              styles.summaryCard,
              {
                borderColor: isDark ? '#334155' : '#e2e8f0',
                backgroundColor: isDark ? '#1e293b' : '#ffffff',
              },
            ]}>
            <View style={styles.summaryHeader}>
              <View style={styles.summaryIconContainer}>
                <LinearGradient
                  colors={['#8b5cf6', '#7c3aed'] as const}
                  style={styles.summaryIcon}>
                  <IconSymbol name="chart.line.uptrend.xyaxis" size={20} color="#ffffff" />
                </LinearGradient>
              </View>
              <ThemedText style={styles.summaryTitle}>Key Insights</ThemedText>
            </View>
            <View style={styles.insightsList}>
              <View style={styles.insightItem}>
                <View style={[styles.insightDot, { backgroundColor: '#6366f1' }]} />
                <ThemedText style={styles.insightText}>
                  Dataset contains {metricsData.totalSalesRows.toLocaleString()} sales records
                </ThemedText>
              </View>
              <View style={styles.insightItem}>
                <View style={[styles.insightDot, { backgroundColor: '#ef4444' }]} />
                <ThemedText style={styles.insightText}>
                  {metricsData.productsWithAnyShortage} products experienced shortages
                </ThemedText>
              </View>
              <View style={styles.insightItem}>
                <View style={[styles.insightDot, { backgroundColor: '#10b981' }]} />
                <ThemedText style={styles.insightText}>
                  {metricsData.uniqueCustomers} unique customers in the system
                </ThemedText>
              </View>
            </View>
          </View>
        )}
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
    padding: isTablet ? 20 : 16,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  headerIconContainer: {
    shadowColor: '#ec4899',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  headerIconGradient: {
    width: isTablet ? 56 : 48,
    height: isTablet ? 56 : 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerText: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: isTablet ? 28 : 22,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: isTablet ? 14 : 13,
    opacity: 0.6,
    fontWeight: '500',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  metricCard: {
    flex: 1,
    minWidth: isTablet ? '31%' : '48%',
    flexBasis: isTablet ? '31%' : '48%',
    borderRadius: 14,
    borderWidth: 1,
    padding: isTablet ? 16 : 12,
    gap: 10,
  },
  metricIconGradient: {
    width: isTablet ? 44 : 38,
    height: isTablet ? 44 : 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metricContent: {
    gap: 4,
  },
  metricTitle: {
    fontSize: isTablet ? 13 : 11,
    opacity: 0.6,
    fontWeight: '500',
  },
  metricValue: {
    fontSize: isTablet ? 28 : 22,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  metricDescription: {
    fontSize: isTablet ? 12 : 10,
    opacity: 0.5,
  },
  chartCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: isTablet ? 20 : 16,
    marginBottom: 16,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  chartHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  chartIconContainer: {
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  chartIcon: {
    width: isTablet ? 40 : 36,
    height: isTablet ? 40 : 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartTitle: {
    fontSize: isTablet ? 17 : 16,
    fontWeight: '600',
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: isTablet ? 180 : 140,
    gap: isTablet ? 8 : 4,
  },
  barContainer: {
    flex: 1,
    alignItems: 'center',
    gap: 10,
  },
  barWrapper: {
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    width: '90%',
    minHeight: 8,
    borderRadius: 6,
  },
  barLabel: {
    fontSize: 12,
    opacity: 0.6,
    fontWeight: '500',
  },
  listCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: isTablet ? 20 : 16,
    marginBottom: 16,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  listIconContainer: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  listIcon: {
    width: isTablet ? 40 : 36,
    height: isTablet ? 40 : 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listTitle: {
    fontSize: isTablet ? 17 : 16,
    fontWeight: '600',
  },
  listItems: {
    gap: 0,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
  },
  listItemBorder: {
    borderBottomWidth: 1,
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankText: {
    fontSize: 14,
    fontWeight: '700',
  },
  listItemContent: {
    flex: 1,
    gap: 4,
  },
  listItemName: {
    fontSize: 15,
    fontWeight: '600',
  },
  listItemValue: {
    fontSize: 13,
    opacity: 0.6,
  },
  summaryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  summaryIconContainer: {
    shadowColor: '#8b5cf6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  summaryIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  insightsList: {
    gap: 16,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  insightDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
  },
  insightText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 15,
    opacity: 0.6,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 16,
  },
  errorIconContainer: {
    marginBottom: 8,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  errorText: {
    fontSize: 14,
    opacity: 0.6,
    textAlign: 'center',
  },
});