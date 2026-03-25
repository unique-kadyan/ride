import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

// Mock API client for corporate services
const corporateApi = {
  getEmployeeProfile: async (userId: number) => {
    // This would call the actual corporate service API
    return {
      data: {
        id: 1,
        corporateId: 1,
        companyName: 'Acme Corporation',
        employeeId: 'EMP001',
        name: 'John Doe',
        department: 'Engineering',
        monthlyRideLimit: 10000,
        usedRideLimit: 3500,
        availableLimit: 6500,
        status: 'ACTIVE',
      },
    };
  },
  getCorporateRides: async (employeeId: number) => {
    return {
      data: [
        {
          id: 1,
          rideId: 101,
          purpose: 'Client meeting',
          projectCode: 'PROJ-001',
          pickupAddress: 'Office Tower, Sector 5',
          dropAddress: 'Client Office, Downtown',
          fareAmount: 450,
          createdAt: '2025-01-02T10:30:00',
          completedAt: '2025-01-02T11:15:00',
          approvalStatus: 'NOT_REQUIRED',
        },
        {
          id: 2,
          rideId: 102,
          purpose: 'Airport pickup',
          projectCode: 'PROJ-002',
          pickupAddress: 'Home',
          dropAddress: 'Airport Terminal 1',
          fareAmount: 850,
          createdAt: '2025-01-01T06:00:00',
          completedAt: '2025-01-01T07:30:00',
          approvalStatus: 'APPROVED',
        },
        {
          id: 3,
          rideId: 103,
          purpose: 'Site inspection',
          projectCode: 'PROJ-001',
          pickupAddress: 'Office Tower, Sector 5',
          dropAddress: 'Construction Site, Noida',
          fareAmount: 650,
          createdAt: '2024-12-28T14:00:00',
          completedAt: '2024-12-28T15:20:00',
          approvalStatus: 'NOT_REQUIRED',
        },
      ],
    };
  },
  getMonthlyUsage: async (employeeId: number) => {
    return {
      data: {
        currentMonth: {
          rides: 8,
          amount: 3500,
          limit: 10000,
        },
        previousMonth: {
          rides: 12,
          amount: 5200,
        },
      },
    };
  },
};

export default function CorporateProfileScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<any>>();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [rides, setRides] = useState<any[]>([]);
  const [usage, setUsage] = useState<any>(null);
  const [selectedTab, setSelectedTab] = useState<'rides' | 'usage'>('rides');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [profileRes, ridesRes, usageRes] = await Promise.all([
        corporateApi.getEmployeeProfile(1),
        corporateApi.getCorporateRides(1),
        corporateApi.getMonthlyUsage(1),
      ]);

      setProfile(profileRes.data);
      setRides(ridesRes.data);
      setUsage(usageRes.data);
    } catch (error) {
      console.log('Failed to load corporate data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleDownloadReceipt = (ride: any) => {
    Alert.alert(
      'Download Receipt',
      `Receipt for ride #${ride.rideId} will be downloaded to your device.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Download',
          onPress: () => {
            // In real app, this would download the receipt
            Alert.alert('Success', 'Receipt downloaded successfully!');
          },
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4f46e5" />
        <Text style={styles.loadingText}>Loading corporate profile...</Text>
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorIcon}>Building</Text>
        <Text style={styles.errorTitle}>Not a Corporate Employee</Text>
        <Text style={styles.errorSubtitle}>
          You are not linked to any corporate account. Contact your company admin to get added.
        </Text>
      </View>
    );
  }

  const usagePercentage = (profile.usedRideLimit / profile.monthlyRideLimit) * 100;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#4f46e5']} />
      }
    >
      {/* Company Card */}
      <View style={styles.companyCard}>
        <View style={styles.companyHeader}>
          <View style={styles.companyIcon}>
            <Text style={styles.companyIconText}>
              {profile.companyName?.charAt(0) || 'C'}
            </Text>
          </View>
          <View style={styles.companyInfo}>
            <Text style={styles.companyName}>{profile.companyName}</Text>
            <Text style={styles.employeeId}>Employee ID: {profile.employeeId}</Text>
          </View>
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>{profile.status}</Text>
          </View>
        </View>

        <View style={styles.employeeDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Department</Text>
            <Text style={styles.detailValue}>{profile.department || 'N/A'}</Text>
          </View>
          <View style={styles.detailDivider} />
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>This Month</Text>
            <Text style={styles.detailValue}>{usage?.currentMonth?.rides || 0} rides</Text>
          </View>
        </View>
      </View>

      {/* Limit Card */}
      <View style={styles.limitCard}>
        <Text style={styles.limitTitle}>Monthly Ride Limit</Text>

        <View style={styles.limitProgress}>
          <View style={styles.limitBar}>
            <View
              style={[
                styles.limitBarFill,
                {
                  width: `${Math.min(usagePercentage, 100)}%`,
                  backgroundColor:
                    usagePercentage > 90
                      ? '#ef4444'
                      : usagePercentage > 70
                      ? '#f59e0b'
                      : '#22c55e',
                },
              ]}
            />
          </View>
          <Text style={styles.limitPercentage}>{Math.round(usagePercentage)}%</Text>
        </View>

        <View style={styles.limitValues}>
          <View style={styles.limitValueItem}>
            <Text style={styles.limitValueLabel}>Used</Text>
            <Text style={styles.limitValueAmount}>Rs.{profile.usedRideLimit?.toLocaleString()}</Text>
          </View>
          <View style={styles.limitValueItem}>
            <Text style={styles.limitValueLabel}>Available</Text>
            <Text style={[styles.limitValueAmount, styles.limitValueAvailable]}>
              Rs.{profile.availableLimit?.toLocaleString()}
            </Text>
          </View>
          <View style={styles.limitValueItem}>
            <Text style={styles.limitValueLabel}>Total Limit</Text>
            <Text style={styles.limitValueAmount}>Rs.{profile.monthlyRideLimit?.toLocaleString()}</Text>
          </View>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'rides' && styles.tabActive]}
          onPress={() => setSelectedTab('rides')}
        >
          <Text style={[styles.tabText, selectedTab === 'rides' && styles.tabTextActive]}>
            Ride History
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'usage' && styles.tabActive]}
          onPress={() => setSelectedTab('usage')}
        >
          <Text style={[styles.tabText, selectedTab === 'usage' && styles.tabTextActive]}>
            Usage Summary
          </Text>
        </TouchableOpacity>
      </View>

      {/* Ride History */}
      {selectedTab === 'rides' && (
        <View style={styles.ridesSection}>
          {rides.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>Car</Text>
              <Text style={styles.emptyTitle}>No Corporate Rides Yet</Text>
              <Text style={styles.emptySubtitle}>
                Your business rides will appear here for reimbursement tracking.
              </Text>
            </View>
          ) : (
            rides.map((ride) => (
              <View key={ride.id} style={styles.rideCard}>
                <View style={styles.rideHeader}>
                  <View>
                    <Text style={styles.rideDate}>{formatDate(ride.createdAt)}</Text>
                    <Text style={styles.rideTime}>{formatTime(ride.createdAt)}</Text>
                  </View>
                  <View style={styles.rideFare}>
                    <Text style={styles.rideFareAmount}>Rs.{ride.fareAmount}</Text>
                    {ride.approvalStatus === 'APPROVED' && (
                      <View style={styles.approvedBadge}>
                        <Text style={styles.approvedText}>Approved</Text>
                      </View>
                    )}
                  </View>
                </View>

                <View style={styles.rideLocations}>
                  <View style={styles.rideLocation}>
                    <View style={styles.pickupDot} />
                    <Text style={styles.rideLocationText} numberOfLines={1}>
                      {ride.pickupAddress}
                    </Text>
                  </View>
                  <View style={styles.rideLocation}>
                    <View style={styles.dropDot} />
                    <Text style={styles.rideLocationText} numberOfLines={1}>
                      {ride.dropAddress}
                    </Text>
                  </View>
                </View>

                <View style={styles.rideDetails}>
                  <View style={styles.rideDetailItem}>
                    <Text style={styles.rideDetailLabel}>Purpose</Text>
                    <Text style={styles.rideDetailValue}>{ride.purpose}</Text>
                  </View>
                  {ride.projectCode && (
                    <View style={styles.rideDetailItem}>
                      <Text style={styles.rideDetailLabel}>Project</Text>
                      <Text style={styles.rideDetailValue}>{ride.projectCode}</Text>
                    </View>
                  )}
                </View>

                <TouchableOpacity
                  style={styles.downloadButton}
                  onPress={() => handleDownloadReceipt(ride)}
                >
                  <Text style={styles.downloadIcon}>Download</Text>
                  <Text style={styles.downloadText}>Download Receipt</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      )}

      {/* Usage Summary */}
      {selectedTab === 'usage' && usage && (
        <View style={styles.usageSection}>
          <View style={styles.usageCard}>
            <Text style={styles.usageCardTitle}>This Month</Text>
            <View style={styles.usageStats}>
              <View style={styles.usageStat}>
                <Text style={styles.usageStatValue}>{usage.currentMonth.rides}</Text>
                <Text style={styles.usageStatLabel}>Rides</Text>
              </View>
              <View style={styles.usageStatDivider} />
              <View style={styles.usageStat}>
                <Text style={styles.usageStatValue}>Rs.{usage.currentMonth.amount}</Text>
                <Text style={styles.usageStatLabel}>Amount</Text>
              </View>
              <View style={styles.usageStatDivider} />
              <View style={styles.usageStat}>
                <Text style={styles.usageStatValue}>
                  {Math.round((usage.currentMonth.amount / usage.currentMonth.limit) * 100)}%
                </Text>
                <Text style={styles.usageStatLabel}>of Limit</Text>
              </View>
            </View>
          </View>

          <View style={styles.usageCard}>
            <Text style={styles.usageCardTitle}>Last Month</Text>
            <View style={styles.usageStats}>
              <View style={styles.usageStat}>
                <Text style={styles.usageStatValue}>{usage.previousMonth.rides}</Text>
                <Text style={styles.usageStatLabel}>Rides</Text>
              </View>
              <View style={styles.usageStatDivider} />
              <View style={styles.usageStat}>
                <Text style={styles.usageStatValue}>Rs.{usage.previousMonth.amount}</Text>
                <Text style={styles.usageStatLabel}>Amount</Text>
              </View>
            </View>
          </View>

          <TouchableOpacity style={styles.exportButton}>
            <Text style={styles.exportIcon}>Download</Text>
            <Text style={styles.exportText}>Export Monthly Report</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Help Section */}
      <View style={styles.helpSection}>
        <Text style={styles.helpTitle}>Need Help?</Text>
        <Text style={styles.helpText}>
          Contact your company admin for any issues with corporate rides or limits.
        </Text>
        <TouchableOpacity style={styles.helpButton}>
          <Text style={styles.helpButtonText}>Contact Support</Text>
        </TouchableOpacity>
      </View>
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
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6b7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#f9fafb',
  },
  errorIcon: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  companyCard: {
    backgroundColor: '#4f46e5',
    margin: 16,
    borderRadius: 20,
    padding: 20,
  },
  companyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  companyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  companyIconText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  companyInfo: {
    flex: 1,
    marginLeft: 16,
  },
  companyName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  employeeId: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  statusBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  employeeDetails: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
  },
  detailItem: {
    flex: 1,
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  detailDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: 16,
  },
  limitCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  limitTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  limitProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  limitBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  limitBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  limitPercentage: {
    marginLeft: 12,
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  limitValues: {
    flexDirection: 'row',
  },
  limitValueItem: {
    flex: 1,
    alignItems: 'center',
  },
  limitValueLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  limitValueAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  limitValueAvailable: {
    color: '#22c55e',
  },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: 16,
    backgroundColor: '#e5e7eb',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  tabTextActive: {
    color: '#111827',
    fontWeight: '600',
  },
  ridesSection: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#fff',
    borderRadius: 16,
  },
  emptyIcon: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  rideCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  rideDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  rideTime: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  rideFare: {
    alignItems: 'flex-end',
  },
  rideFareAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  approvedBadge: {
    marginTop: 4,
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  approvedText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#16a34a',
  },
  rideLocations: {
    marginBottom: 16,
  },
  rideLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  pickupDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#22c55e',
    marginRight: 10,
  },
  dropDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ef4444',
    marginRight: 10,
  },
  rideLocationText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
  },
  rideDetails: {
    flexDirection: 'row',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    marginBottom: 16,
  },
  rideDetailItem: {
    marginRight: 24,
  },
  rideDetailLabel: {
    fontSize: 10,
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  rideDetailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
    paddingVertical: 12,
    borderRadius: 10,
  },
  downloadIcon: {
    fontSize: 10,
    color: '#4f46e5',
    marginRight: 8,
  },
  downloadText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#4f46e5',
  },
  usageSection: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  usageCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  usageCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  usageStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  usageStat: {
    flex: 1,
    alignItems: 'center',
  },
  usageStatValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#4f46e5',
    marginBottom: 4,
  },
  usageStatLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  usageStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#e5e7eb',
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4f46e5',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 4,
  },
  exportIcon: {
    fontSize: 10,
    color: '#fff',
    marginRight: 8,
  },
  exportText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  helpSection: {
    margin: 16,
    padding: 20,
    backgroundColor: '#f0f9ff',
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 32,
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  helpText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  helpButton: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  helpButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
});
