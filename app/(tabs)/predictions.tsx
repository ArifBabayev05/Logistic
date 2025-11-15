import { useMutation, useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import {
  calculateRiskScore,
  formatFillRate,
  getRiskColor,
  getRiskPercentage,
  type RiskScoredItem
} from '@/api/orders';
import { validateAndCheckOrder, type ValidationResponse } from '@/api/validation';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useProduct, type Product } from '@/contexts/ProductContext';
import { useColorScheme } from '@/hooks/use-color-scheme';

const { width } = Dimensions.get('window');
const isTablet = width > 768;

// Test product codes from documentation
const TEST_PRODUCTS = {
  HIGH_RISK: ['411289', '401137', '402179'],
  MEDIUM_RISK: ['409510', '409601'],
  LOW_RISK: ['410914', '401369', '410457'],
};

function RiskBadge({ risk }: { risk: 'HIGH' | 'MEDIUM' | 'LOW' }) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const configs = {
    HIGH: {
      bg: isDark ? 'rgba(239, 68, 68, 0.15)' : '#fee2e2',
      textColor: '#ef4444',
      label: 'High',
    },
    MEDIUM: {
      bg: isDark ? 'rgba(245, 158, 11, 0.15)' : '#fef3c7',
      textColor: '#f59e0b',
      label: 'Medium',
    },
    LOW: {
      bg: isDark ? 'rgba(16, 185, 129, 0.15)' : '#d1fae5',
      textColor: '#10b981',
      label: 'Low',
    },
  };

  const config = configs[risk];

  return (
    <View style={[styles.badge, { backgroundColor: config.bg }]}>
      <View style={[styles.badgeDot, { backgroundColor: config.textColor }]} />
        <ThemedText style={[styles.badgeText, { color: config.textColor }]}>
        {config.label} Risk
        </ThemedText>
    </View>
  );
}

export default function PredictionsScreen() {
  const router = useRouter();
  const { setSelectedProduct } = useProduct();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // State for order text parsing
  const [orderText, setOrderText] = useState('');
  const [validationResult, setValidationResult] = useState<ValidationResponse | null>(null);
  const [showValidationResult, setShowValidationResult] = useState(false);

  // Calculate risk for test products
  const { data: riskData, isLoading: isLoadingRisk, refetch: refetchRisk } = useQuery({
    queryKey: ['risk-scores', 'test-products'],
    queryFn: async () => {
      const allTestProducts = [
        ...TEST_PRODUCTS.HIGH_RISK,
        ...TEST_PRODUCTS.MEDIUM_RISK,
        ...TEST_PRODUCTS.LOW_RISK,
      ];
      const items = allTestProducts.map((code) => ({
        productCode: code,
        quantity: 10,
      }));

      const response = await calculateRiskScore({ items });
      return response;
    },
    enabled: true,
  });

  // Validate and check order mutation
  const validateOrderMutation = useMutation({
    mutationFn: validateAndCheckOrder,
    onSuccess: (data) => {
      setValidationResult(data);
      setShowValidationResult(true);
    },
    onError: (error: Error) => {
      Alert.alert('Error', error.message || 'Failed to validate order');
    },
  });

  const handleProductPress = (item: RiskScoredItem) => {
    const product: Product = {
      id: item.productCode,
      productName: item.productName || `Product ${item.productCode}`,
      customerName: 'Customer',
      risk: item.risk === 'HIGH' ? 'High' : item.risk === 'MEDIUM' ? 'Medium' : 'Low',
    };
    setSelectedProduct(product);
    router.push('/(tabs)/substitutions');
  };

  const handleParseText = () => {
    if (!orderText.trim()) {
      Alert.alert('Error', 'Please enter order text');
      return;
    }
    validateOrderMutation.mutate({ 
      text: orderText,
      customerNumber: '30386' 
    });
  };

  const highRiskCount = riskData?.meta.highRiskCount || 0;
  const mediumRiskCount = riskData?.meta.mediumRiskCount || 0;
  const lowRiskCount = riskData?.meta.lowRiskCount || 0;
  const totalCount = highRiskCount + mediumRiskCount + lowRiskCount;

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
                colors={['#6366f1', '#8b5cf6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
                style={styles.headerIconGradient}>
                <IconSymbol name="chart.bar.fill" size={24} color="#ffffff" />
            </LinearGradient>
          </View>
            <View style={styles.headerText}>
              <ThemedText type="title" style={styles.title}>
                Risk Predictions
          </ThemedText>
              <ThemedText style={styles.subtitle}>
                AI-powered inventory risk analysis
          </ThemedText>
            </View>
          </View>
        </View>

        {/* Stats Overview */}
        <View style={styles.statsContainer}>
          <View
          style={[
              styles.statsCard,
            {
                backgroundColor: isDark ? '#1e293b' : '#ffffff',
                borderColor: isDark ? '#334155' : '#e2e8f0',
            },
          ]}>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <ThemedText style={styles.statValue}>{totalCount}</ThemedText>
                <ThemedText style={styles.statLabel}>Total Items</ThemedText>
              </View>
              <View style={[styles.statDivider, { backgroundColor: isDark ? '#334155' : '#e2e8f0' }]} />
              <View style={styles.statItem}>
                <View style={styles.statValueRow}>
                  <View style={[styles.statDot, { backgroundColor: '#ef4444' }]} />
                  <ThemedText style={styles.statValue}>{highRiskCount}</ThemedText>
                </View>
                <ThemedText style={styles.statLabel}>High Risk</ThemedText>
              </View>
              <View style={[styles.statDivider, { backgroundColor: isDark ? '#334155' : '#e2e8f0' }]} />
              <View style={styles.statItem}>
                <View style={styles.statValueRow}>
                  <View style={[styles.statDot, { backgroundColor: '#f59e0b' }]} />
                  <ThemedText style={styles.statValue}>{mediumRiskCount}</ThemedText>
                </View>
                <ThemedText style={styles.statLabel}>Medium</ThemedText>
              </View>
              <View style={[styles.statDivider, { backgroundColor: isDark ? '#334155' : '#e2e8f0' }]} />
              <View style={styles.statItem}>
                <View style={styles.statValueRow}>
                  <View style={[styles.statDot, { backgroundColor: '#10b981' }]} />
                  <ThemedText style={styles.statValue}>{lowRiskCount}</ThemedText>
                </View>
                <ThemedText style={styles.statLabel}>Low</ThemedText>
              </View>
            </View>
          </View>
        </View>

        {/* AI Parser */}
        <View
          style={[
            styles.parserCard,
            {
              backgroundColor: isDark ? '#1e293b' : '#ffffff',
              borderColor: isDark ? '#334155' : '#e2e8f0',
            },
          ]}>
          <View style={styles.parserHeader}>
            <View style={styles.parserIconContainer}>
            <LinearGradient
                colors={['#8b5cf6', '#a78bfa']}
                style={styles.parserIcon}>
                <IconSymbol name="sparkles" size={20} color="#ffffff" />
            </LinearGradient>
          </View>
            <View style={styles.parserHeaderText}>
              <ThemedText style={styles.parserTitle}>AI Order Parser</ThemedText>
              <ThemedText style={styles.parserDescription}>
                Parse orders in natural language
          </ThemedText>
            </View>
          </View>
          <TextInput
            style={[
              styles.textInput,
              {
                borderColor: isDark ? '#334155' : '#e2e8f0',
                backgroundColor: isDark ? '#0f172a' : '#f8fafc',
                color: isDark ? '#f1f5f9' : '#0f172a',
              },
            ]}
            placeholder="e.g., I need 5 boxes of mozzarella and 2kg tomatoes"
            placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
            value={orderText}
            onChangeText={setOrderText}
            multiline
            numberOfLines={3}
          />
          <Pressable
            style={({ pressed }) => [
              styles.parseButton,
              pressed && styles.pressed,
              validateOrderMutation.isPending && styles.buttonDisabled,
            ]}
            disabled={validateOrderMutation.isPending}
            onPress={handleParseText}>
            <LinearGradient
              colors={['#8b5cf6', '#7c3aed'] as const}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.parseButtonGradient}>
              {validateOrderMutation.isPending ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <>
                  <IconSymbol name="text.bubble.fill" size={18} color="#ffffff" />
                  <ThemedText style={styles.parseButtonText}>Validate Order</ThemedText>
                </>
              )}
            </LinearGradient>
          </Pressable>
        </View>

        {/* Validation Results */}
        {showValidationResult && validationResult && (
          <View
            style={[
              styles.validationCard,
              {
                backgroundColor: isDark ? '#1e293b' : '#ffffff',
                borderColor: isDark ? '#334155' : '#e2e8f0',
              },
            ]}>
            <View style={styles.validationHeader}>
              <LinearGradient
                colors={['#10b981', '#059669'] as const}
                style={styles.validationIconGradient}>
                <IconSymbol name="checkmark.circle.fill" size={20} color="#ffffff" />
              </LinearGradient>
              <View style={styles.validationHeaderText}>
                <ThemedText style={styles.validationTitle}>Validation Results</ThemedText>
                <ThemedText style={styles.validationSubtitle}>
                  {validationResult.summary.matchedItems} of {validationResult.summary.totalItems} items matched
              </ThemedText>
              </View>
              <Pressable onPress={() => setShowValidationResult(false)}>
                <IconSymbol name="xmark.circle.fill" size={24} color={isDark ? '#64748b' : '#94a3b8'} />
            </Pressable>
            </View>

            <View style={styles.validationSummary}>
              <View style={styles.summaryItem}>
                <ThemedText style={styles.summaryLabel}>Risk Level</ThemedText>
                <View
                  style={[
                    styles.summaryBadge,
                    {
                      backgroundColor:
                        validationResult.summary.overallRiskLevel === 'HIGH'
                          ? 'rgba(239, 68, 68, 0.15)'
                          : validationResult.summary.overallRiskLevel === 'MEDIUM'
                          ? 'rgba(245, 158, 11, 0.15)'
                          : 'rgba(16, 185, 129, 0.15)',
                    },
                  ]}>
                  <ThemedText
                    style={[
                      styles.summaryValue,
                      {
                        color:
                          validationResult.summary.overallRiskLevel === 'HIGH'
                            ? '#ef4444'
                            : validationResult.summary.overallRiskLevel === 'MEDIUM'
                            ? '#f59e0b'
                            : '#10b981',
                      },
                    ]}>
                    {validationResult.summary.overallRiskLevel}
              </ThemedText>
                </View>
          </View>
        </View>

            <View style={styles.validationItems}>
              {validationResult.parsedItems.length === 0 ? (
                <View style={[
                  styles.noResultsContainer,
                  {
                    backgroundColor: isDark ? '#0f172a' : '#f8fafc',
                    borderColor: isDark ? '#334155' : '#e2e8f0',
                  }
                ]}>
          <LinearGradient
                    colors={['#ef4444', '#dc2626'] as const}
                    style={styles.noResultsIcon}>
                    <IconSymbol name="exclamationmark.triangle.fill" size={24} color="#ffffff" />
                  </LinearGradient>
                  <ThemedText style={styles.noResultsTitle}>
                    No Items Detected
            </ThemedText>
                  <ThemedText style={styles.noResultsText}>
                    Unable to parse order items from the text. Please check the format and try again.
            </ThemedText>
                </View>
              ) : validationResult.summary.matchedItems === 0 ? (
                <View style={[
                  styles.noResultsContainer,
                  {
                    backgroundColor: isDark ? '#0f172a' : '#f8fafc',
                    borderColor: isDark ? '#334155' : '#e2e8f0',
                  }
                ]}>
          <LinearGradient
                    colors={['#f59e0b', '#d97706'] as const}
                    style={styles.noResultsIcon}>
                    <IconSymbol name="questionmark.circle.fill" size={24} color="#ffffff" />
                  </LinearGradient>
                  <ThemedText style={styles.noResultsTitle}>
                    No Products Matched
                  </ThemedText>
                  <ThemedText style={styles.noResultsText}>
                    {validationResult.parsedItems.length} item(s) detected, but none could be matched to our catalog.
                  </ThemedText>
                  <View style={styles.unmatchedList}>
                    {validationResult.parsedItems.map((item, index) => (
                      <View key={index} style={styles.unmatchedItem}>
                        <IconSymbol name="xmark.circle" size={16} color="#f59e0b" />
                        <ThemedText style={styles.unmatchedItemText}>
                          "{item.parsedName}"
                        </ThemedText>
            </View>
                    ))}
                  </View>
                </View>
              ) : (
                validationResult.parsedItems.map((item, index) => (
                  <View
                    key={index}
                    style={[
                      styles.validationItem,
                      {
                        borderColor: isDark ? '#334155' : '#e2e8f0',
                        backgroundColor: isDark ? '#0f172a' : '#f8fafc',
                      },
                    ]}>
                    <View style={styles.validationItemHeader}>
                      <ThemedText style={styles.validationItemName}>
                        "{item.parsedName}"
            </ThemedText>
                      {item.bestMatch ? (
                        <View style={styles.matchBadge}>
                          <IconSymbol name="checkmark" size={12} color="#10b981" />
                          <ThemedText style={styles.matchText}>
                            {Math.round(item.bestMatch.matchScore * 100)}%
            </ThemedText>
                        </View>
                      ) : (
                        <View style={[styles.matchBadge, { backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}>
                          <IconSymbol name="xmark" size={12} color="#ef4444" />
                          <ThemedText style={[styles.matchText, { color: '#ef4444' }]}>
                            No Match
                          </ThemedText>
                        </View>
                      )}
                    </View>
                    {item.bestMatch ? (
                      <>
                        <ThemedText style={styles.matchedProduct}>
                          → {item.bestMatch.productName}
                        </ThemedText>
                        {item.inventory && (
                          <View style={styles.inventoryInfo}>
                            <View style={styles.infoRow}>
                              <ThemedText style={styles.infoLabel}>Fill Rate:</ThemedText>
                              <ThemedText style={styles.infoValue}>
                                {item.inventory.fillRate.toFixed(1)}%
                              </ThemedText>
                            </View>
                            <View style={styles.infoRow}>
                              <ThemedText style={styles.infoLabel}>Risk:</ThemedText>
                              <ThemedText
                                style={[
                                  styles.infoValue,
                                  {
                                    color:
                                      item.inventory.riskLevel === 'HIGH'
                                        ? '#ef4444'
                                        : item.inventory.riskLevel === 'MEDIUM'
                                        ? '#f59e0b'
                                        : '#10b981',
                                  },
                                ]}>
                                {item.inventory.riskLevel} ({item.inventory.riskScore.toFixed(1)})
                              </ThemedText>
                            </View>

                            {/* Risk Breakdown */}
                            {item.inventory.breakdown && (
                              <View style={styles.breakdownSection}>
                                <ThemedText style={styles.breakdownTitle}>Risk Breakdown:</ThemedText>
                                {Object.entries(item.inventory.breakdown).map(([key, value]) => (
                                  <View key={key} style={styles.breakdownItem}>
                                    <ThemedText style={styles.breakdownLabel}>
                                      {key.replace(/([A-Z])/g, ' $1').trim()}:
                                    </ThemedText>
                                    <View style={styles.progressBarContainer}>
                                      <View 
                                        style={[
                                          styles.progressBarBackground,
                                          { backgroundColor: isDark ? '#334155' : '#e2e8f0' }
                                        ]}>
                                        <View
                                          style={[
                                            styles.progressBarFill,
                                            {
                                              width: `${Math.min(value * 100, 100)}%`,
                                              backgroundColor: 
                                                value < 0.3 ? '#ef4444' : 
                                                value < 0.7 ? '#f59e0b' : '#10b981'
                                            }
                                          ]}
                                        />
            </View>
                                    </View>
                                    <ThemedText style={styles.breakdownValue}>
                                      {(value * 100).toFixed(0)}%
            </ThemedText>
                                  </View>
                                ))}
                              </View>
                            )}

                            {/* Risk Factors */}
                            {item.inventory.factors && (
                              <View style={styles.factorsSection}>
                                <ThemedText style={styles.factorsTitle}>Factors:</ThemedText>
                                <View style={styles.factorsList}>
                                  {item.inventory.factors.recentFillRate !== undefined && (
                                    <View style={styles.factorChip}>
                                      <ThemedText style={styles.factorText}>
                                        Recent Fill: {item.inventory.factors.recentFillRate.toFixed(1)}%
            </ThemedText>
        </View>
                                  )}
                                  {item.inventory.factors.demandTrend && (
                                    <View style={styles.factorChip}>
                                      <ThemedText style={styles.factorText}>
                                        Trend: {item.inventory.factors.demandTrend}
                                      </ThemedText>
                                    </View>
                                  )}
                                  {item.inventory.factors.orderVolatility !== undefined && (
                                    <View style={styles.factorChip}>
                                      <ThemedText style={styles.factorText}>
                                        Volatility: {item.inventory.factors.orderVolatility.toFixed(2)}
                                      </ThemedText>
                                    </View>
                                  )}
                                  {item.inventory.factors.salesCount !== undefined && (
                                    <View style={styles.factorChip}>
                                      <ThemedText style={styles.factorText}>
                                        Sales: {item.inventory.factors.salesCount}
                                      </ThemedText>
                                    </View>
                                  )}
                                  {item.inventory.factors.daysSinceLastOrder !== undefined && (
                                    <View style={styles.factorChip}>
                                      <ThemedText style={styles.factorText}>
                                        Last Order: {item.inventory.factors.daysSinceLastOrder}d ago
                                      </ThemedText>
                                    </View>
                                  )}
                                </View>
                              </View>
                            )}

                            {/* Explanation */}
                            {item.inventory.explanation && (
                              <View style={styles.explanationSection}>
                                <ThemedText style={styles.explanationText}>
                                  💡 {item.inventory.explanation}
                                </ThemedText>
                              </View>
                            )}
                          </View>
                        )}
                      </>
                    ) : (
                      <ThemedText style={[styles.matchedProduct, { color: '#94a3b8', fontStyle: 'italic' }]}>
                        Product not found in catalog
                      </ThemedText>
                    )}
                  </View>
                ))
              )}
            </View>
          </View>
        )}

        {/* Loading State */}
        {isLoadingRisk && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={isDark ? '#818cf8' : '#6366f1'} />
            <ThemedText style={styles.loadingText}>Analyzing risk factors...</ThemedText>
          </View>
        )}

        {/* Products List */}
        {riskData && (
          <>
            <View style={styles.sectionHeader}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Products
              </ThemedText>
              <View style={styles.countBadge}>
                <ThemedText style={styles.countText}>{riskData.items.length}</ThemedText>
              </View>
            </View>

            <View style={styles.productsList}>
              {riskData.items.map((item, index) => (
                <Pressable
                  key={item.productCode}
                  onPress={() => handleProductPress(item)}
                  style={({ pressed }) => [
                      styles.productCard,
                      {
                      backgroundColor: isDark ? '#1e293b' : '#ffffff',
                      borderColor: isDark ? '#334155' : '#e2e8f0',
                    },
                    pressed && styles.pressed,
                  ]}>
                    <View style={styles.productHeader}>
                        <LinearGradient
                      colors={isDark ? ['#334155', '#475569'] : ['#f1f5f9', '#e2e8f0']}
                          style={styles.productIconGradient}>
                      <IconSymbol
                        name="cube.box.fill"
                        size={24}
                        color={isDark ? '#94a3b8' : '#64748b'}
                      />
                        </LinearGradient>
                      <View style={styles.productInfo}>
                      <ThemedText style={styles.productName}>
                          {item.productName || `Product ${item.productCode}`}
                        </ThemedText>
                      <ThemedText style={styles.productCode}>
                        #{item.productCode}
                      </ThemedText>
                    </View>
                    <RiskBadge risk={item.risk} />
                  </View>

                        <ThemedText style={styles.productExplanation}>
                          {item.explanation}
                  </ThemedText>

                  <View style={styles.productMetrics}>
                    <View style={styles.metricItem}>
                      <ThemedText style={styles.metricLabel}>Fill Rate</ThemedText>
                      <ThemedText style={styles.metricValue}>
                        {formatFillRate(item.factors.fillRate)}
                      </ThemedText>
                    </View>
                    <View style={styles.metricItem}>
                      <ThemedText style={styles.metricLabel}>Risk Score</ThemedText>
                      <ThemedText style={styles.metricValue}>
                        {getRiskPercentage(item.riskScore)}%
                        </ThemedText>
                      </View>
                    </View>

                  <View style={styles.riskBar}>
                        <View
                          style={[
                        styles.riskBarFill,
                            {
                              width: `${getRiskPercentage(item.riskScore)}%`,
                              backgroundColor: getRiskColor(item.risk),
                            },
                          ]}
                        />
                    </View>

                    <View style={styles.productFooter}>
                    <ThemedText style={styles.viewDetailsText}>View Details</ThemedText>
                    <IconSymbol
                      name="chevron.right"
                      size={18}
                      color={isDark ? '#64748b' : '#94a3b8'}
                    />
                      </View>
                </Pressable>
              ))}
            </View>
          </>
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
    shadowColor: '#6366f1',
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
  statsContainer: {
    marginBottom: 16,
  },
  statsCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: isTablet ? 20 : 16,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statValue: {
    fontSize: isTablet ? 24 : 18,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: isTablet ? 12 : 10,
    opacity: 0.6,
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: isTablet ? 40 : 32,
  },
  parserCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: isTablet ? 20 : 16,
    marginBottom: isTablet ? 28 : 20,
    gap: 14,
  },
  parserHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  parserIconContainer: {
    shadowColor: '#8b5cf6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  parserIcon: {
    width: isTablet ? 44 : 40,
    height: isTablet ? 44 : 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  parserHeaderText: {
    flex: 1,
    gap: 3,
  },
  parserTitle: {
    fontSize: isTablet ? 16 : 15,
    fontWeight: '600',
  },
  parserDescription: {
    fontSize: isTablet ? 13 : 12,
    opacity: 0.6,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    minHeight: 70,
    textAlignVertical: 'top',
    fontWeight: '500',
  },
  parseButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  parseButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  parseButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 15,
    opacity: 0.6,
    fontWeight: '500',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  countBadge: {
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  countText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6366f1',
  },
  productsList: {
    gap: 12,
  },
  productCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: isTablet ? 18 : 14,
    gap: 12,
  },
  productHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  productIconGradient: {
    width: isTablet ? 48 : 44,
    height: isTablet ? 48 : 44,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productInfo: {
    flex: 1,
    gap: 3,
  },
  productName: {
    fontSize: isTablet ? 16 : 15,
    fontWeight: '600',
    lineHeight: 20,
  },
  productCode: {
    fontSize: isTablet ? 13 : 12,
    opacity: 0.5,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  productExplanation: {
    fontSize: 14,
    opacity: 0.7,
    lineHeight: 20,
  },
  productMetrics: {
    flexDirection: 'row',
    gap: 20,
  },
  metricItem: {
    gap: 4,
  },
  metricLabel: {
    fontSize: 12,
    opacity: 0.5,
    fontWeight: '500',
  },
  metricValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  riskBar: {
    height: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  riskBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  productFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  viewDetailsText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366f1',
  },
  validationCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: isTablet ? 20 : 16,
    marginBottom: isTablet ? 28 : 20,
    gap: 16,
  },
  validationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  validationIconGradient: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  validationHeaderText: {
    flex: 1,
    gap: 3,
  },
  validationTitle: {
    fontSize: isTablet ? 17 : 16,
    fontWeight: '600',
  },
  validationSubtitle: {
    fontSize: isTablet ? 13 : 12,
    opacity: 0.6,
  },
  validationSummary: {
    paddingVertical: 12,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontSize: 14,
    opacity: 0.7,
    fontWeight: '500',
  },
  summaryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  validationItems: {
    gap: 10,
  },
  validationItem: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  validationItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  validationItemName: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  matchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  matchText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#10b981',
  },
  matchedProduct: {
    fontSize: 14,
    opacity: 0.8,
    fontWeight: '500',
  },
  inventoryInfo: {
    gap: 6,
    marginTop: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  infoLabel: {
    fontSize: 13,
    opacity: 0.6,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  noResultsContainer: {
    padding: isTablet ? 28 : 20,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    gap: 12,
  },
  noResultsIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  noResultsTitle: {
    fontSize: isTablet ? 18 : 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  noResultsText: {
    fontSize: isTablet ? 15 : 14,
    opacity: 0.7,
    textAlign: 'center',
    lineHeight: 22,
  },
  unmatchedList: {
    marginTop: 16,
    gap: 8,
    width: '100%',
  },
  unmatchedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  unmatchedItemText: {
    fontSize: 14,
    flex: 1,
  },
  breakdownSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
    gap: 8,
  },
  breakdownTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
  },
  breakdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  breakdownLabel: {
    fontSize: 12,
    width: isTablet ? 120 : 100,
    textTransform: 'capitalize',
  },
  progressBarContainer: {
    flex: 1,
    height: 6,
  },
  progressBarBackground: {
    height: '100%',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  breakdownValue: {
    fontSize: 12,
    fontWeight: '600',
    width: 40,
    textAlign: 'right',
  },
  factorsSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
    gap: 8,
  },
  factorsTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
  },
  factorsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  factorChip: {
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  factorText: {
    fontSize: 11,
    color: '#6366f1',
    fontWeight: '600',
  },
  explanationSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  explanationText: {
    fontSize: 13,
    lineHeight: 18,
    opacity: 0.8,
    fontStyle: 'italic',
  },
});
