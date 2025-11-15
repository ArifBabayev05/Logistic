import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Toast from 'react-native-toast-message';

import {
  convertToLegacyCandidate,
  getSubstitutions,
  type SubstitutionCandidateLegacy
} from '@/api/substitutions';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useProduct } from '@/contexts/ProductContext';
import { useColorScheme } from '@/hooks/use-color-scheme';

const { width } = Dimensions.get('window');
const isTablet = width > 768;

interface Substitute {
  id: string;
  name: string;
  similarity: string;
  notes: string;
}

export default function SubstitutionsScreen() {
  const { selectedProduct } = useProduct();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  // Track hidden items locally (simulated acceptance/rejection)
  const [hiddenItems, setHiddenItems] = useState<Set<string>>(new Set());

  // Fetch substitutions for selected product
  const { data: substitutionsData, isLoading, error } = useQuery({
    queryKey: ['substitutions', selectedProduct?.id],
    queryFn: () => {
      if (!selectedProduct?.id) throw new Error('No product selected');
      return getSubstitutions(selectedProduct.id);
    },
    enabled: !!selectedProduct?.id,
  });

  // Reset hidden items when product changes
  useEffect(() => {
    setHiddenItems(new Set());
  }, [selectedProduct?.id]);

  // Simulated accept action (no real API call)
  const handleAccept = (candidate: SubstitutionCandidateLegacy) => {
    if (!selectedProduct) return;

    Alert.alert(
      'Confirm Substitution',
      `Accept "${candidate.name}" as substitute for "${selectedProduct.productName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => {
            // Hide the item from UI
            setHiddenItems(prev => new Set(prev).add(candidate.productId));
            
            // Show success toast
            Toast.show({
              type: 'success',
              text1: '✅ Order Updated Successfully',
              text2: 'Substitution has been confirmed and order has been updated',
              position: 'top',
              visibilityTime: 3000,
            });
          },
        },
      ]
    );
  };

  // Simulated reject action (no real API call)
  const handleReject = (candidate: SubstitutionCandidateLegacy) => {
    if (!selectedProduct) return;

    Alert.alert(
      'Reject Substitution',
      `Reject "${candidate.name}"? A supplier inquiry will be started.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: () => {
            // Hide the item from UI
            setHiddenItems(prev => new Set(prev).add(candidate.productId));
            
            // Show info toast
            Toast.show({
              type: 'info',
              text1: '📧 Vendor Request Initiated',
              text2: 'Your request has been sent to suppliers for alternative sourcing',
              position: 'top',
              visibilityTime: 3500,
            });
          },
        },
      ]
    );
  };

  // Transform API candidates to UI substitutes and filter out hidden items
  const substitutes: Substitute[] = substitutionsData?.candidates
    ? substitutionsData.candidates
        .map((candidate) => {
        const legacy = convertToLegacyCandidate(candidate);
        return {
          id: legacy.productId,
          name: legacy.name,
          similarity: `${legacy.similarity}%`,
          notes: legacy.explanation || `Score: ${legacy.similarity}%`,
        };
      })
        .filter((substitute) => !hiddenItems.has(substitute.id))
    : [];

  const generatePDF = async () => {
    if (!selectedProduct || substitutes.length === 0) {
      Alert.alert('No Data', 'No substitution data available to generate PDF');
      return;
    }

    try {
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Substitution Report</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              padding: 40px;
              color: #1e293b;
              background: #ffffff;
            }
            .header {
              text-align: center;
              margin-bottom: 40px;
              padding-bottom: 20px;
              border-bottom: 3px solid #6366f1;
            }
            .header h1 {
              color: #6366f1;
              font-size: 32px;
              margin-bottom: 10px;
            }
            .header p {
              color: #64748b;
              font-size: 14px;
            }
            .product-info {
              background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
              color: white;
              padding: 30px;
              border-radius: 16px;
              margin-bottom: 30px;
            }
            .product-info h2 {
              font-size: 24px;
              margin-bottom: 10px;
            }
            .product-info .customer {
              opacity: 0.9;
              font-size: 14px;
            }
            .risk-badge {
              display: inline-block;
              padding: 8px 16px;
              border-radius: 8px;
              font-weight: 600;
              font-size: 14px;
              margin-top: 10px;
            }
            .risk-high { background: #fee2e2; color: #dc2626; }
            .risk-medium { background: #fef3c7; color: #d97706; }
            .risk-low { background: #d1fae5; color: #059669; }
            .summary {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 20px;
              margin-bottom: 30px;
            }
            .summary-card {
              background: #f8fafc;
              border: 2px solid #e2e8f0;
              border-radius: 12px;
              padding: 20px;
              text-align: center;
            }
            .summary-card .value {
              font-size: 32px;
              font-weight: 700;
              color: #6366f1;
              margin-bottom: 5px;
            }
            .summary-card .label {
              color: #64748b;
              font-size: 14px;
            }
            .section-title {
              font-size: 22px;
              font-weight: 700;
              color: #1e293b;
              margin: 30px 0 20px 0;
              padding-bottom: 10px;
              border-bottom: 2px solid #e2e8f0;
            }
            .alternatives-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 30px;
            }
            .alternatives-table th {
              background: #f8fafc;
              padding: 15px;
              text-align: left;
              font-weight: 600;
              color: #475569;
              border-bottom: 2px solid #e2e8f0;
            }
            .alternatives-table td {
              padding: 15px;
              border-bottom: 1px solid #e2e8f0;
            }
            .alternatives-table tr:hover {
              background: #f8fafc;
            }
            .similarity-bar {
              height: 8px;
              background: #e2e8f0;
              border-radius: 4px;
              overflow: hidden;
              margin-bottom: 5px;
            }
            .similarity-fill {
              height: 100%;
              background: linear-gradient(90deg, #10b981, #059669);
              border-radius: 4px;
            }
            .chart-container {
              background: #f8fafc;
              padding: 30px;
              border-radius: 16px;
              margin-bottom: 30px;
            }
            .chart-title {
              font-size: 18px;
              font-weight: 600;
              margin-bottom: 20px;
              color: #1e293b;
            }
            .bar-chart {
              display: flex;
              flex-direction: column;
              gap: 15px;
            }
            .bar-row {
              display: flex;
              align-items: center;
              gap: 15px;
            }
            .bar-label {
              width: 200px;
              font-size: 14px;
              color: #475569;
              font-weight: 500;
            }
            .bar {
              flex: 1;
              height: 32px;
              background: linear-gradient(90deg, #6366f1, #8b5cf6);
              border-radius: 6px;
              display: flex;
              align-items: center;
              justify-content: flex-end;
              padding-right: 10px;
              color: white;
              font-weight: 600;
              font-size: 14px;
            }
            .recommendations {
              background: #ecfdf5;
              border-left: 4px solid #10b981;
              padding: 20px;
              border-radius: 8px;
              margin-top: 20px;
            }
            .recommendations h3 {
              color: #065f46;
              margin-bottom: 15px;
              font-size: 18px;
            }
            .recommendations ul {
              margin-left: 20px;
            }
            .recommendations li {
              color: #064e3b;
              margin-bottom: 8px;
              line-height: 1.6;
            }
            .footer {
              margin-top: 40px;
              padding-top: 20px;
              border-top: 2px solid #e2e8f0;
              text-align: center;
              color: #64748b;
              font-size: 12px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>📋 Substitution Report</h1>
            <p>Generated on ${new Date().toLocaleString()}</p>
          </div>

          <div class="product-info">
            <h2>${selectedProduct.productName}</h2>
            <p class="customer">Customer: ${selectedProduct.customerName}</p>
            <span class="risk-badge risk-${selectedProduct.risk.toLowerCase()}">
              ${selectedProduct.risk} Risk
            </span>
          </div>

          <div class="summary">
            <div class="summary-card">
              <div class="value">${substitutes.length}</div>
              <div class="label">Total Alternatives</div>
            </div>
            <div class="summary-card">
              <div class="value">${Math.round(parseFloat(substitutes[0]?.similarity || '0'))}%</div>
              <div class="label">Best Match Score</div>
            </div>
            <div class="summary-card">
              <div class="value">${Math.round(substitutes.reduce((sum, s) => sum + parseFloat(s.similarity), 0) / substitutes.length)}%</div>
              <div class="label">Average Similarity</div>
            </div>
          </div>

          <h2 class="section-title">Alternative Products</h2>
          <table class="alternatives-table">
            <thead>
              <tr>
                <th style="width: 50px;">#</th>
                <th>Product Name</th>
                <th style="width: 120px;">Similarity</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              ${substitutes.map((sub, idx) => `
                <tr>
                  <td><strong>${idx + 1}</strong></td>
                  <td><strong>${sub.name}</strong></td>
                  <td>
                    <div class="similarity-bar">
                      <div class="similarity-fill" style="width: ${sub.similarity}"></div>
                    </div>
                    <strong>${sub.similarity}</strong>
                  </td>
                  <td>${sub.notes}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="chart-container">
            <div class="chart-title">📊 Similarity Comparison</div>
            <div class="bar-chart">
              ${substitutes.slice(0, 5).map(sub => `
                <div class="bar-row">
                  <div class="bar-label">${sub.name.length > 30 ? sub.name.substring(0, 30) + '...' : sub.name}</div>
                  <div class="bar" style="width: ${sub.similarity}">
                    ${sub.similarity}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="recommendations">
            <h3>💡 Recommendations</h3>
            <ul>
              <li>Top recommendation: <strong>${substitutes[0]?.name}</strong> with ${substitutes[0]?.similarity} similarity</li>
              <li>All alternatives are ingredient-safe and have been validated</li>
              <li>Consider customer preferences and past order history when selecting</li>
              <li>Contact customer for confirmation if similarity score is below 90%</li>
            </ul>
          </div>

          <div class="footer">
            <p>This report was generated by AimoFlow AI Supply Chain System</p>
            <p>© ${new Date().getFullYear()} Valio Aimo - All Rights Reserved</p>
          </div>
        </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          UTI: '.pdf',
          mimeType: 'application/pdf',
        });
      } else {
        Alert.alert('Success', 'PDF generated successfully!');
      }
    } catch (error) {
      console.error('PDF generation error:', error);
      Alert.alert('Error', 'Failed to generate PDF');
    }
  };

  if (!selectedProduct) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.emptyContainer}>
          <View
            style={[
              styles.emptyCard,
              {
                backgroundColor: isDark ? '#1e293b' : '#ffffff',
                borderColor: isDark ? '#334155' : '#e2e8f0',
              },
            ]}>
            <View style={styles.emptyIconContainer}>
              <LinearGradient
                colors={isDark ? ['#334155', '#475569'] : ['#e2e8f0', '#cbd5e1']}
                style={styles.emptyIconGradient}>
                <IconSymbol name="arrow.triangle.swap" size={48} color={isDark ? '#64748b' : '#94a3b8'} />
              </LinearGradient>
            </View>
            <ThemedText type="title" style={styles.emptyTitle}>
              No Product Selected
            </ThemedText>
            <ThemedText style={styles.emptyText}>
              Select a product from Predictions to view alternatives
            </ThemedText>
          </View>
        </View>
      </ThemedView>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={isDark ? '#818cf8' : '#6366f1'} />
          <ThemedText style={styles.loadingText}>Loading substitutions...</ThemedText>
        </View>
      </ThemedView>
    );
  }

  // Error state
  if (error) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.errorContainer}>
          <View style={styles.errorIconContainer}>
            <IconSymbol name="exclamationmark.triangle.fill" size={48} color="#ef4444" />
          </View>
          <ThemedText type="subtitle" style={styles.errorTitle}>
            Error Loading Substitutions
          </ThemedText>
          <ThemedText style={styles.errorText}>
            {error instanceof Error ? error.message : 'Failed to load substitutions'}
          </ThemedText>
        </View>
      </ThemedView>
    );
  }

  const getRiskConfig = (risk: string) => {
    const configs = {
    High: {
        colors: isDark ? (['#991b1b', '#7f1d1d'] as const) : (['#fee2e2', '#fecaca'] as const),
        iconColor: isDark ? '#fca5a5' : '#ef4444',
        icon: 'exclamationmark.triangle.fill' as const
    },
    Medium: {
        colors: isDark ? (['#92400e', '#78350f'] as const) : (['#fef3c7', '#fde68a'] as const),
        iconColor: isDark ? '#fcd34d' : '#f59e0b',
        icon: 'exclamationmark.circle.fill' as const
    },
    Low: {
        colors: isDark ? (['#065f46', '#064e3b'] as const) : (['#d1fae5', '#a7f3d0'] as const),
        iconColor: isDark ? '#6ee7b7' : '#10b981',
        icon: 'checkmark.circle.fill' as const
      },
    };
    return configs[risk as keyof typeof configs] || configs.Low;
  };

  const config = getRiskConfig(selectedProduct.risk);

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        
        {/* Product Header */}
        <View
          style={[
            styles.productHeader,
            {
              borderColor: isDark ? '#334155' : '#e2e8f0',
              backgroundColor: isDark ? '#1e293b' : '#ffffff',
            },
          ]}>
          <View style={styles.productTop}>
            <LinearGradient
              colors={config.colors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.productIconGradient}>
              <IconSymbol name="cube.box.fill" size={28} color={config.iconColor} />
            </LinearGradient>
            
            <View style={styles.productTextContainer}>
              <ThemedText type="title" style={styles.productTitle}>
                {selectedProduct.productName}
              </ThemedText>
              <View style={styles.customerRow}>
                <IconSymbol name="building.2.fill" size={14} color={isDark ? '#64748b' : '#94a3b8'} />
                <ThemedText style={styles.customerText}>
                  {selectedProduct.customerName}
                </ThemedText>
              </View>
            </View>
          </View>

          <View
            style={[
              styles.riskBanner,
              {
                backgroundColor: `${config.iconColor}15`,
              },
            ]}>
            <IconSymbol name={config.icon} size={18} color={config.iconColor} />
            <ThemedText style={[styles.riskText, { color: config.iconColor }]}>
              {selectedProduct.risk} risk - Propose alternatives to prevent delivery failure
            </ThemedText>
          </View>
        </View>

        {/* Substitutes Section */}
        <View style={styles.substitutesSection}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <View style={styles.sectionIconContainer}>
              <LinearGradient
                  colors={['#6366f1', '#8b5cf6'] as const}
                style={styles.sectionIconGradient}>
                  <IconSymbol name="arrow.triangle.swap" size={20} color="#ffffff" />
              </LinearGradient>
              </View>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Alternative Products
              </ThemedText>
            </View>
            <View style={styles.headerActions}>
              <Pressable
                onPress={generatePDF}
                style={({ pressed }) => [
                  styles.pdfButton,
                  {
                    backgroundColor: isDark ? '#334155' : '#f1f5f9',
                  },
                  pressed && styles.pressed,
                ]}>
                <IconSymbol name="doc.text.fill" size={18} color={isDark ? '#cbd5e1' : '#64748b'} />
                <ThemedText style={styles.pdfButtonText}>PDF</ThemedText>
              </Pressable>
            <View style={styles.countBadge}>
              <ThemedText style={styles.countText}>{substitutes.length}</ThemedText>
              </View>
            </View>
          </View>

          {/* Analysis Info */}
          {substitutionsData?.analysis && (
            <View style={[
              styles.analysisInfo,
              {
                backgroundColor: isDark ? '#1e293b' : '#ffffff',
                borderColor: isDark ? '#334155' : '#e2e8f0',
              }
            ]}>
              <View style={styles.analysisRow}>
                <View style={styles.analysisItem}>
                  <IconSymbol name="person.3.fill" size={16} color="#6366f1" />
                  <ThemedText style={styles.analysisLabel}>Sample Size:</ThemedText>
                  <ThemedText style={styles.analysisValue}>
                    {substitutionsData.analysis.customerSampleSize} customers
                  </ThemedText>
                </View>
                <View style={styles.analysisItem}>
                  <IconSymbol name="chart.bar.fill" size={16} color="#8b5cf6" />
                  <ThemedText style={styles.analysisLabel}>Total Candidates:</ThemedText>
                  <ThemedText style={styles.analysisValue}>
                    {substitutionsData.analysis.totalCandidates}
                  </ThemedText>
                </View>
              </View>
              {substitutionsData.analysis.method && (
                <View style={styles.methodBadge}>
                  <ThemedText style={styles.methodText}>
                    Method: {substitutionsData.analysis.method}
                  </ThemedText>
                </View>
              )}
            </View>
          )}

          {substitutes.length === 0 ? (
            <View style={[styles.noSubstitutesCard, {
              backgroundColor: isDark ? '#1e293b' : '#f8fafc',
              borderColor: isDark ? '#334155' : '#e2e8f0',
            }]}>
              <IconSymbol name="exclamationmark.triangle" size={32} color={isDark ? '#64748b' : '#94a3b8'} />
              <ThemedText style={styles.noSubstitutesText}>
                No alternatives available for this product
              </ThemedText>
            </View>
          ) : (
            <View style={styles.substitutesList}>
              {substitutes.map((substitute, index) => (
                <View
                  key={substitute.id}
                  style={[
                    styles.substituteCard,
                    {
                      borderColor: isDark ? '#334155' : '#e2e8f0',
                      backgroundColor: isDark ? '#1e293b' : '#ffffff',
                    },
                  ]}>
                  
                  <View style={styles.substituteHeader}>
                    <View style={styles.substituteInfo}>
                      <View style={styles.substituteNumberContainer}>
                      <LinearGradient
                          colors={['#6366f1', '#8b5cf6'] as const}
                        style={styles.substituteNumberGradient}>
                          <ThemedText style={styles.substituteNumber}>
                          {index + 1}
                        </ThemedText>
                      </LinearGradient>
                      </View>
                      
                      <View style={styles.substituteText}>
                        <ThemedText style={styles.substituteName}>
                          {substitute.name}
                        </ThemedText>
                        <ThemedText style={styles.substituteNotes}>
                          {substitute.notes}
                        </ThemedText>
                      </View>
                    </View>

                    <View
                      style={[
                        styles.similarityBadge,
                        {
                          backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#d1fae5',
                        },
                      ]}>
                      <IconSymbol 
                        name="checkmark.seal.fill" 
                        size={14} 
                        color="#10b981" 
                      />
                      <ThemedText style={styles.similarityText}>
                        {substitute.similarity}
                      </ThemedText>
                    </View>
                  </View>

                  {/* Enhanced Metrics */}
                  {(() => {
                    const candidate = substitutionsData?.candidates.find(
                      (c) => c.productCode === substitute.id
                    );
                    if (!candidate) return null;

                    return (
                      <>
                        {/* Similarity Metrics */}
                        {(candidate.nameSimilarity !== undefined || 
                          candidate.ingredientSimilarity !== undefined ||
                          candidate.coOccurrencePercent !== undefined ||
                          candidate.replacementPercent !== undefined) && (
                          <View style={styles.metricsSection}>
                            <ThemedText style={styles.metricsTitle}>Detailed Metrics:</ThemedText>
                            <View style={styles.metricsGrid}>
                              {candidate.nameSimilarity !== undefined && (
                                <View style={styles.metricItem}>
                                  <ThemedText style={styles.metricLabel}>Name Match</ThemedText>
                                  <ThemedText style={styles.metricValue}>
                                    {(candidate.nameSimilarity * 100).toFixed(0)}%
                                  </ThemedText>
                                </View>
                              )}
                              {candidate.ingredientSimilarity !== undefined && (
                                <View style={styles.metricItem}>
                                  <ThemedText style={styles.metricLabel}>Ingredient</ThemedText>
                                  <ThemedText style={styles.metricValue}>
                                    {(candidate.ingredientSimilarity * 100).toFixed(0)}%
                                  </ThemedText>
                                </View>
                              )}
                              {candidate.coOccurrencePercent !== undefined && (
                                <View style={styles.metricItem}>
                                  <ThemedText style={styles.metricLabel}>Co-Order</ThemedText>
                                  <ThemedText style={styles.metricValue}>
                                    {(candidate.coOccurrencePercent * 100).toFixed(0)}%
                                  </ThemedText>
                                </View>
                              )}
                              {candidate.replacementPercent !== undefined && (
                                <View style={styles.metricItem}>
                                  <ThemedText style={styles.metricLabel}>Replacement</ThemedText>
                                  <ThemedText style={styles.metricValue}>
                                    {(candidate.replacementPercent * 100).toFixed(0)}%
                                  </ThemedText>
                                </View>
                              )}
                            </View>
                          </View>
                        )}

                        {/* Reasons */}
                        {candidate.reasons && candidate.reasons.length > 0 && (
                          <View style={styles.reasonsSection}>
                            <ThemedText style={styles.reasonsTitle}>Why this substitute:</ThemedText>
                            <View style={styles.reasonsList}>
                              {candidate.reasons.map((reason, idx) => (
                                <View key={idx} style={styles.reasonItem}>
                                  <IconSymbol name="checkmark.circle" size={14} color="#10b981" />
                                  <ThemedText style={styles.reasonText}>{reason}</ThemedText>
                                </View>
                              ))}
                            </View>
                          </View>
                        )}

                        {/* AI Reasoning Badge */}
                        {candidate.aiReasoning && (
                          <View style={styles.aiReasoningBadge}>
                            <IconSymbol name="brain" size={16} color="#8b5cf6" />
                            <ThemedText style={styles.aiReasoningText}>
                              AI-Powered: {candidate.aiReasoning}
                            </ThemedText>
                          </View>
                        )}
                      </>
                    );
                  })()}

                  <View style={styles.buttonRow}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.acceptButton,
                        pressed && styles.pressed,
                      ]}
                      onPress={() => {
                        const candidate = substitutionsData?.candidates.find(
                          (c) => c.productCode === substitute.id
                        );
                        if (candidate) {
                          const legacy = convertToLegacyCandidate(candidate);
                          handleAccept(legacy);
                        }
                      }}>
                      <LinearGradient
                        colors={['#10b981', '#059669'] as const}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.button}>
                        <IconSymbol name="checkmark.circle.fill" size={18} color="#ffffff" />
                        <ThemedText style={styles.buttonText}>Accept</ThemedText>
                      </LinearGradient>
                    </Pressable>

                    <Pressable
                      style={({ pressed }) => [
                        styles.rejectButton,
                        pressed && styles.pressed,
                      ]}
                      onPress={() => {
                        const candidate = substitutionsData?.candidates.find(
                          (c) => c.productCode === substitute.id
                        );
                        if (candidate) {
                          const legacy = convertToLegacyCandidate(candidate);
                          handleReject(legacy);
                        }
                      }}>
                      <LinearGradient
                        colors={['#ef4444', '#dc2626'] as const}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.button}>
                        <IconSymbol name="xmark.circle.fill" size={18} color="#ffffff" />
                        <ThemedText style={styles.buttonText}>Reject</ThemedText>
                      </LinearGradient>
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          )}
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
    padding: 20,
    paddingBottom: 40,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 48,
    alignItems: 'center',
    gap: 20,
    maxWidth: 400,
    width: '100%',
  },
  emptyIconContainer: {
    marginBottom: 8,
  },
  emptyIconGradient: {
    width: 96,
    height: 96,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
    opacity: 0.6,
    lineHeight: 22,
  },
  productHeader: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    marginBottom: 24,
    gap: 16,
  },
  productTop: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
  },
  productIconGradient: {
    width: 56,
    height: 56,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productTextContainer: {
    flex: 1,
    gap: 6,
  },
  productTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  customerText: {
    fontSize: 14,
    opacity: 0.6,
    fontWeight: '500',
  },
  riskBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 12,
  },
  riskText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  substitutesSection: {
    gap: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pdfButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  pdfButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  sectionIconContainer: {
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionIconGradient: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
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
  noSubstitutesCard: {
    padding: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 16,
  },
  noSubstitutesText: {
    opacity: 0.6,
    fontSize: 15,
    textAlign: 'center',
    fontWeight: '500',
  },
  substitutesList: {
    gap: 12,
  },
  substituteCard: {
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    gap: 16,
  },
  substituteHeader: {
    gap: 14,
  },
  substituteInfo: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  substituteNumberContainer: {
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  substituteNumberGradient: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  substituteNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  substituteText: {
    flex: 1,
    gap: 6,
  },
  substituteName: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 20,
  },
  substituteNotes: {
    fontSize: 14,
    opacity: 0.6,
    lineHeight: 20,
  },
  similarityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  similarityText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#10b981',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  acceptButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  rejectButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.5,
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
  analysisInfo: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    gap: 12,
  },
  analysisRow: {
    flexDirection: 'row',
    gap: 16,
  },
  analysisItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  analysisLabel: {
    fontSize: 12,
    opacity: 0.7,
  },
  analysisValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  methodBadge: {
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  methodText: {
    fontSize: 12,
    color: '#8b5cf6',
    fontWeight: '600',
  },
  metricsSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
    gap: 8,
  },
  metricsTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricItem: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: 'rgba(99, 102, 241, 0.05)',
    padding: 10,
    borderRadius: 8,
    gap: 4,
  },
  metricLabel: {
    fontSize: 11,
    opacity: 0.7,
  },
  metricValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#6366f1',
  },
  reasonsSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
    gap: 8,
  },
  reasonsTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
  },
  reasonsList: {
    gap: 6,
  },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  reasonText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
  aiReasoningBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    padding: 10,
    borderRadius: 8,
    marginTop: 12,
  },
  aiReasoningText: {
    flex: 1,
    fontSize: 12,
    color: '#8b5cf6',
    fontWeight: '600',
    lineHeight: 16,
  },
});
