import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { BarChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface DailyEarning {
  date: string;
  netEarnings: number;
  ridesCompleted: number;
  dayOfWeek: string;
}

interface EarningsSummary {
  todayEarnings: number;
  weeklyEarnings: number;
  monthlyEarnings: number;
  pendingPayout: number;
  walletBalance: number;
  todayRides: number;
  weeklyRides: number;
  todayOnlineMinutes: number;
  todayTips: number;
  weeklyTips: number;
  todayCommission: number;
  weeklyCommission: number;
  todayIncentives: number;
  weeklyIncentives: number;
}

type TimePeriod = 'daily' | 'weekly' | 'monthly';

export default function EarningsScreen() {
  const navigation = useNavigation();
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('weekly');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  // Mock data - replace with API calls
  const [summary, setSummary] = useState<EarningsSummary>({
    todayEarnings: 1850,
    weeklyEarnings: 12500,
    monthlyEarnings: 48500,
    pendingPayout: 8500,
    walletBalance: 15200,
    todayRides: 8,
    weeklyRides: 45,
    todayOnlineMinutes: 420,
    todayTips: 180,
    weeklyTips: 1250,
    todayCommission: 370,
    weeklyCommission: 2500,
    todayIncentives: 200,
    weeklyIncentives: 1500,
  });

  const [dailyEarnings, setDailyEarnings] = useState<DailyEarning[]>([
    { date: '2024-01-15', netEarnings: 1850, ridesCompleted: 8, dayOfWeek: 'Mon' },
    { date: '2024-01-14', netEarnings: 2100, ridesCompleted: 10, dayOfWeek: 'Sun' },
    { date: '2024-01-13', netEarnings: 1650, ridesCompleted: 7, dayOfWeek: 'Sat' },
    { date: '2024-01-12', netEarnings: 1900, ridesCompleted: 9, dayOfWeek: 'Fri' },
    { date: '2024-01-11', netEarnings: 2200, ridesCompleted: 11, dayOfWeek: 'Thu' },
    { date: '2024-01-10', netEarnings: 1400, ridesCompleted: 6, dayOfWeek: 'Wed' },
    { date: '2024-01-09', netEarnings: 1800, ridesCompleted: 8, dayOfWeek: 'Tue' },
  ]);

  useEffect(() => {
    fetchEarningsData();
  }, []);

  const fetchEarningsData = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API calls
      // const summaryResponse = await api.get('/api/drivers/{driverId}/earnings');
      // const dailyResponse = await api.get('/api/drivers/{driverId}/earnings/daily');
      // setSummary(summaryResponse.data);
      // setDailyEarnings(dailyResponse.data);
    } catch (error) {
      console.error('Failed to fetch earnings data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchEarningsData();
    setRefreshing(false);
  }, []);

  const getDisplayEarnings = () => {
    switch (selectedPeriod) {
      case 'daily':
        return summary.todayEarnings;
      case 'weekly':
        return summary.weeklyEarnings;
      case 'monthly':
        return summary.monthlyEarnings;
      default:
        return summary.weeklyEarnings;
    }
  };

  const getDisplayRides = () => {
    switch (selectedPeriod) {
      case 'daily':
        return summary.todayRides;
      case 'weekly':
        return summary.weeklyRides;
      default:
        return summary.weeklyRides;
    }
  };

  const formatOnlineTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const chartData = {
    labels: dailyEarnings.map((e) => e.dayOfWeek).reverse(),
    datasets: [
      {
        data: dailyEarnings.map((e) => e.netEarnings).reverse(),
      },
    ],
  };

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: '#10b981',
    },
    barPercentage: 0.6,
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Today's Earnings Hero Card */}
      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>Today&apos;s Earnings</Text>
        <Text style={styles.heroAmount}>
          {'\u20B9'}{summary.todayEarnings.toLocaleString()}
        </Text>
        <View style={styles.heroStats}>
          <View style={styles.heroStat}>
            <Ionicons name="car-outline" size={16} color="rgba(255,255,255,0.8)" />
            <Text style={styles.heroStatText}>{summary.todayRides} rides</Text>
          </View>
          <View style={styles.heroStatDivider} />
          <View style={styles.heroStat}>
            <Ionicons name="time-outline" size={16} color="rgba(255,255,255,0.8)" />
            <Text style={styles.heroStatText}>{formatOnlineTime(summary.todayOnlineMinutes)}</Text>
          </View>
          <View style={styles.heroStatDivider} />
          <View style={styles.heroStat}>
            <Ionicons name="gift-outline" size={16} color="rgba(255,255,255,0.8)" />
            <Text style={styles.heroStatText}>{'\u20B9'}{summary.todayTips} tips</Text>
          </View>
        </View>
      </View>

      {/* Period Toggle */}
      <View style={styles.periodToggle}>
        {(['daily', 'weekly', 'monthly'] as TimePeriod[]).map((period) => (
          <TouchableOpacity
            key={period}
            style={[
              styles.periodButton,
              selectedPeriod === period && styles.periodButtonActive,
            ]}
            onPress={() => setSelectedPeriod(period)}
          >
            <Text
              style={[
                styles.periodButtonText,
                selectedPeriod === period && styles.periodButtonTextActive,
              ]}
            >
              {period.charAt(0).toUpperCase() + period.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Period Summary Card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Earnings</Text>
            <Text style={styles.summaryValue}>
              {'\u20B9'}{getDisplayEarnings().toLocaleString()}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Rides</Text>
            <Text style={styles.summaryValue}>{getDisplayRides()}</Text>
          </View>
        </View>
      </View>

      {/* Earnings Chart */}
      <View style={styles.chartContainer}>
        <Text style={styles.sectionTitle}>7-Day Earnings</Text>
        <BarChart
          data={chartData}
          width={SCREEN_WIDTH - 48}
          height={200}
          chartConfig={chartConfig}
          style={styles.chart}
          fromZero
          showValuesOnTopOfBars
          yAxisLabel={'\u20B9'}
          yAxisSuffix=""
        />
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('Incentives' as never)}
        >
          <View style={[styles.actionIcon, { backgroundColor: '#fef3c7' }]}>
            <Ionicons name="trophy-outline" size={24} color="#f59e0b" />
          </View>
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>Incentives</Text>
            <Text style={styles.actionSubtitle}>
              {'\u20B9'}{summary.weeklyIncentives} earned
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('Payouts' as never)}
        >
          <View style={[styles.actionIcon, { backgroundColor: '#dbeafe' }]}>
            <Ionicons name="wallet-outline" size={24} color="#3b82f6" />
          </View>
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>Payouts</Text>
            <Text style={styles.actionSubtitle}>
              {'\u20B9'}{summary.walletBalance.toLocaleString()} available
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
        </TouchableOpacity>
      </View>

      {/* Payout Card */}
      <View style={styles.payoutCard}>
        <View style={styles.payoutInfo}>
          <Text style={styles.payoutLabel}>Wallet Balance</Text>
          <Text style={styles.payoutAmount}>
            {'\u20B9'}{summary.walletBalance.toLocaleString()}
          </Text>
          <Text style={styles.payoutHint}>Next payout on Monday</Text>
        </View>
        <TouchableOpacity
          style={styles.withdrawButton}
          onPress={() => navigation.navigate('Payouts' as never)}
        >
          <Text style={styles.withdrawText}>Withdraw</Text>
        </TouchableOpacity>
      </View>

      {/* Earnings Breakdown */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Today&apos;s Breakdown</Text>

        <View style={styles.breakdownCard}>
          <View style={styles.breakdownRow}>
            <View style={styles.breakdownItem}>
              <Text style={styles.breakdownLabel}>Gross Fare</Text>
              <Text style={styles.breakdownValue}>
                {'\u20B9'}{(summary.todayEarnings + summary.todayCommission).toLocaleString()}
              </Text>
            </View>
          </View>

          <View style={styles.breakdownDivider} />

          <View style={styles.breakdownRow}>
            <View style={styles.breakdownItem}>
              <Text style={styles.breakdownLabelNegative}>Commission (20%)</Text>
              <Text style={styles.breakdownValueNegative}>
                -{'\u20B9'}{summary.todayCommission.toLocaleString()}
              </Text>
            </View>
          </View>

          <View style={styles.breakdownDivider} />

          <View style={styles.breakdownRow}>
            <View style={styles.breakdownItem}>
              <Text style={styles.breakdownLabel}>Tips</Text>
              <Text style={styles.breakdownValuePositive}>
                +{'\u20B9'}{summary.todayTips.toLocaleString()}
              </Text>
            </View>
          </View>

          <View style={styles.breakdownDivider} />

          <View style={styles.breakdownRow}>
            <View style={styles.breakdownItem}>
              <Text style={styles.breakdownLabel}>Incentives</Text>
              <Text style={styles.breakdownValuePositive}>
                +{'\u20B9'}{summary.todayIncentives.toLocaleString()}
              </Text>
            </View>
          </View>

          <View style={[styles.breakdownDivider, { backgroundColor: '#10b981' }]} />

          <View style={styles.breakdownRow}>
            <View style={styles.breakdownItem}>
              <Text style={styles.breakdownLabelTotal}>Net Earnings</Text>
              <Text style={styles.breakdownValueTotal}>
                {'\u20B9'}{summary.todayEarnings.toLocaleString()}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Daily History */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Days</Text>

        {dailyEarnings.slice(0, 5).map((day, index) => (
          <View key={day.date} style={styles.dayCard}>
            <View style={styles.dayInfo}>
              <Text style={styles.dayName}>{day.dayOfWeek}</Text>
              <Text style={styles.dayDate}>{day.date}</Text>
            </View>
            <View style={styles.dayStats}>
              <Text style={styles.dayRides}>{day.ridesCompleted} rides</Text>
              <Text style={styles.dayEarnings}>
                {'\u20B9'}{day.netEarnings.toLocaleString()}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* Subscription Card */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Subscription</Text>
        <View style={styles.subscriptionCard}>
          <View>
            <Text style={styles.subscriptionType}>Weekly Plan</Text>
            <Text style={styles.subscriptionPrice}>{'\u20B9'}499/week</Text>
          </View>
          <View style={styles.subscriptionBadge}>
            <Text style={styles.subscriptionBadgeText}>Active</Text>
          </View>
        </View>
        <Text style={styles.subscriptionHint}>
          Zero commission on all rides. Renews on Jan 20
        </Text>
      </View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  heroCard: {
    backgroundColor: '#10b981',
    margin: 16,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  heroLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  heroAmount: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  heroStatText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
  },
  heroStatDivider: {
    width: 1,
    height: 16,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: 12,
  },
  periodToggle: {
    flexDirection: 'row',
    marginHorizontal: 16,
    backgroundColor: '#e5e7eb',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  periodButtonActive: {
    backgroundColor: '#fff',
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  periodButtonTextActive: {
    color: '#10b981',
    fontWeight: '600',
  },
  summaryCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 16,
  },
  chartContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  chart: {
    marginTop: 12,
    borderRadius: 16,
  },
  quickActions: {
    marginHorizontal: 16,
    marginBottom: 16,
    gap: 8,
  },
  actionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  actionSubtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  payoutCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  payoutInfo: {},
  payoutLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  payoutAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 2,
  },
  payoutHint: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  withdrawButton: {
    backgroundColor: '#10b981',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  withdrawText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  breakdownCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
  },
  breakdownRow: {
    paddingVertical: 12,
  },
  breakdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breakdownLabel: {
    fontSize: 14,
    color: '#374151',
  },
  breakdownLabelNegative: {
    fontSize: 14,
    color: '#ef4444',
  },
  breakdownLabelTotal: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  breakdownValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  breakdownValuePositive: {
    fontSize: 14,
    fontWeight: '500',
    color: '#10b981',
  },
  breakdownValueNegative: {
    fontSize: 14,
    fontWeight: '500',
    color: '#ef4444',
  },
  breakdownValueTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10b981',
  },
  breakdownDivider: {
    height: 1,
    backgroundColor: '#f3f4f6',
  },
  dayCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  dayInfo: {},
  dayName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  dayDate: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  dayStats: {
    alignItems: 'flex-end',
  },
  dayRides: {
    fontSize: 12,
    color: '#6b7280',
  },
  dayEarnings: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10b981',
    marginTop: 2,
  },
  subscriptionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subscriptionType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  subscriptionPrice: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  subscriptionBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  subscriptionBadgeText: {
    color: '#10b981',
    fontWeight: '600',
    fontSize: 12,
  },
  subscriptionHint: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 8,
  },
  bottomSpacer: {
    height: 40,
  },
});
