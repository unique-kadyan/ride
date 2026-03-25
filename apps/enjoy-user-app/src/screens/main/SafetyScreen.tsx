import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../../navigation/MainNavigator';

type SafetyScreenNavigationProp = NativeStackNavigationProp<HomeStackParamList>;

interface SafetyPreferences {
  autoShareTrips: boolean;
  nightTimeSafetyMode: boolean;
  shareRouteWithContacts: boolean;
  allowAnonymousFeedback: boolean;
}

const safetyTips = [
  {
    title: 'Verify Your Ride',
    description: 'Always check the driver photo, vehicle number, and model before getting in.',
    icon: '1',
  },
  {
    title: 'Share Your Trip',
    description: 'Share your live trip status with trusted contacts for added safety.',
    icon: '2',
  },
  {
    title: 'Stay Connected',
    description: 'Keep your phone charged and stay connected during your ride.',
    icon: '3',
  },
  {
    title: 'Trust Your Instincts',
    description: 'If something feels wrong, use the SOS button or cancel the ride.',
    icon: '4',
  },
  {
    title: 'Sit in Back Seat',
    description: 'For solo rides, sitting in the back seat gives you more control.',
    icon: '5',
  },
  {
    title: 'Save Emergency Numbers',
    description: 'Add trusted contacts who will be notified in case of emergency.',
    icon: '6',
  },
];

export default function SafetyScreen() {
  const navigation = useNavigation<SafetyScreenNavigationProp>();
  const [preferences, setPreferences] = useState<SafetyPreferences>({
    autoShareTrips: false,
    nightTimeSafetyMode: true,
    shareRouteWithContacts: false,
    allowAnonymousFeedback: true,
  });
  const [trustedContactsCount, setTrustedContactsCount] = useState(0);
  const [womenSafetyMode, setWomenSafetyMode] = useState(false);
  const [preferFemaleDriver, setPreferFemaleDriver] = useState(true);
  const [mandatoryPin, setMandatoryPin] = useState(true);

  useEffect(() => {
    // Fetch trusted contacts count and preferences from API
    fetchSafetyData();
  }, []);

  const fetchSafetyData = async () => {
    try {
      // In production, fetch from API
      // const response = await fetch('/api/safety/contacts/userId');
      // setTrustedContactsCount(response.data.length);
      setTrustedContactsCount(2); // Mock data
    } catch (error) {
      console.log('Error fetching safety data:', error);
    }
  };

  const updatePreference = (key: keyof SafetyPreferences, value: boolean) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
    // In production, save to API
  };

  const callPolice = () => {
    Alert.alert(
      'Call Police',
      'Are you sure you want to call the police emergency line (100)?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call 100', style: 'destructive', onPress: () => Linking.openURL('tel:100') },
      ]
    );
  };

  const callWomenHelpline = () => {
    Alert.alert(
      'Women Helpline',
      'Call Women Helpline (181)?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call 181', onPress: () => Linking.openURL('tel:181') },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Women Safety Mode */}
      <View style={styles.womenSafetyCard}>
        <View style={styles.womenSafetyHeader}>
          <View style={styles.womenSafetyIcon}>
            <Ionicons name="shield-checkmark" size={22} color="#ec4899" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.womenSafetyTitle}>Women Safety Mode</Text>
            <Text style={styles.womenSafetySubtitle}>
              {womenSafetyMode ? 'Enhanced safety is active for all rides' : 'Enable for extra protection on every ride'}
            </Text>
          </View>
          <Switch
            value={womenSafetyMode}
            onValueChange={setWomenSafetyMode}
            trackColor={{ false: '#e5e7eb', true: '#fbcfe8' }}
            thumbColor={womenSafetyMode ? '#ec4899' : '#f4f4f5'}
          />
        </View>

        {womenSafetyMode && (
          <View style={styles.womenSafetyOptions}>
            <View style={styles.womenSafetyOption}>
              <View style={{ flex: 1 }}>
                <Text style={styles.womenOptionTitle}>Prefer female driver</Text>
                <Text style={styles.womenOptionDesc}>Request female drivers when available</Text>
              </View>
              <Switch
                value={preferFemaleDriver}
                onValueChange={setPreferFemaleDriver}
                trackColor={{ false: '#e5e7eb', true: '#fbcfe8' }}
                thumbColor={preferFemaleDriver ? '#ec4899' : '#f4f4f5'}
              />
            </View>
            <View style={styles.womenSafetyOption}>
              <View style={{ flex: 1 }}>
                <Text style={styles.womenOptionTitle}>PIN verification</Text>
                <Text style={styles.womenOptionDesc}>Driver must enter PIN to start ride</Text>
              </View>
              <Switch
                value={mandatoryPin}
                onValueChange={setMandatoryPin}
                trackColor={{ false: '#e5e7eb', true: '#fbcfe8' }}
                thumbColor={mandatoryPin ? '#ec4899' : '#f4f4f5'}
              />
            </View>
            <View style={styles.womenSafetyFeatures}>
              <View style={styles.womenFeatureItem}>
                <Ionicons name="navigate" size={14} color="#ec4899" />
                <Text style={styles.womenFeatureText}>Route deviation alerts</Text>
              </View>
              <View style={styles.womenFeatureItem}>
                <Ionicons name="people" size={14} color="#ec4899" />
                <Text style={styles.womenFeatureText}>Auto-share with contacts</Text>
              </View>
              <View style={styles.womenFeatureItem}>
                <Ionicons name="call" size={14} color="#ec4899" />
                <Text style={styles.womenFeatureText}>Quick call to helpline 181</Text>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* Emergency Section */}
      <View style={styles.emergencySection}>
        <Text style={styles.sectionTitle}>Emergency</Text>
        <View style={styles.emergencyButtons}>
          <TouchableOpacity
            style={styles.sosButton}
            onPress={() => navigation.navigate('SOS' as never)}
          >
            <Text style={styles.sosIcon}>SOS</Text>
            <Text style={styles.sosText}>Emergency SOS</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.policeButton} onPress={callPolice}>
            <Text style={styles.emergencyIcon}>100</Text>
            <Text style={styles.emergencyButtonText}>Call Police</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.helplineButton} onPress={callWomenHelpline}>
            <Text style={styles.emergencyIcon}>181</Text>
            <Text style={styles.emergencyButtonText}>Women Helpline</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Trusted Contacts Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Trusted Contacts</Text>
          <Text style={styles.contactCount}>{trustedContactsCount}/5</Text>
        </View>
        <Text style={styles.sectionDescription}>
          These contacts will be notified in case of an emergency SOS.
        </Text>
        <TouchableOpacity
          style={styles.manageButton}
          onPress={() => navigation.navigate('TrustedContacts' as never)}
        >
          <Text style={styles.manageButtonText}>Manage Trusted Contacts</Text>
          <Text style={styles.arrowIcon}>{'>'}</Text>
        </TouchableOpacity>
      </View>

      {/* Safety Preferences Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Safety Preferences</Text>

        <View style={styles.preferenceItem}>
          <View style={styles.preferenceInfo}>
            <Text style={styles.preferenceTitle}>Auto-share trips</Text>
            <Text style={styles.preferenceDescription}>
              Automatically share trip with trusted contacts
            </Text>
          </View>
          <Switch
            value={preferences.autoShareTrips}
            onValueChange={(value) => updatePreference('autoShareTrips', value)}
            trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
            thumbColor={preferences.autoShareTrips ? '#2563eb' : '#f3f4f6'}
          />
        </View>

        <View style={styles.preferenceItem}>
          <View style={styles.preferenceInfo}>
            <Text style={styles.preferenceTitle}>Night-time safety mode</Text>
            <Text style={styles.preferenceDescription}>
              Extra safety checks for rides between 9 PM - 6 AM
            </Text>
          </View>
          <Switch
            value={preferences.nightTimeSafetyMode}
            onValueChange={(value) => updatePreference('nightTimeSafetyMode', value)}
            trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
            thumbColor={preferences.nightTimeSafetyMode ? '#2563eb' : '#f3f4f6'}
          />
        </View>

        <View style={styles.preferenceItem}>
          <View style={styles.preferenceInfo}>
            <Text style={styles.preferenceTitle}>Share route deviations</Text>
            <Text style={styles.preferenceDescription}>
              Alert contacts if driver deviates from route
            </Text>
          </View>
          <Switch
            value={preferences.shareRouteWithContacts}
            onValueChange={(value) => updatePreference('shareRouteWithContacts', value)}
            trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
            thumbColor={preferences.shareRouteWithContacts ? '#2563eb' : '#f3f4f6'}
          />
        </View>

        <View style={styles.preferenceItem}>
          <View style={styles.preferenceInfo}>
            <Text style={styles.preferenceTitle}>Anonymous feedback</Text>
            <Text style={styles.preferenceDescription}>
              Allow anonymous safety feedback
            </Text>
          </View>
          <Switch
            value={preferences.allowAnonymousFeedback}
            onValueChange={(value) => updatePreference('allowAnonymousFeedback', value)}
            trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
            thumbColor={preferences.allowAnonymousFeedback ? '#2563eb' : '#f3f4f6'}
          />
        </View>
      </View>

      {/* Safety Tips Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Safety Tips</Text>
        {safetyTips.map((tip, index) => (
          <View key={index} style={styles.tipCard}>
            <View style={styles.tipNumber}>
              <Text style={styles.tipNumberText}>{tip.icon}</Text>
            </View>
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>{tip.title}</Text>
              <Text style={styles.tipDescription}>{tip.description}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Report Issue */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Need Help?</Text>
        <TouchableOpacity style={styles.reportButton}>
          <Text style={styles.reportButtonText}>Report a Safety Concern</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.supportButton}>
          <Text style={styles.supportButtonText}>Contact Support</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  womenSafetyCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#fce7f3',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  womenSafetyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  womenSafetyIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fdf2f8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  womenSafetyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#be185d',
  },
  womenSafetySubtitle: {
    fontSize: 12,
    color: '#9d174d',
    marginTop: 2,
  },
  womenSafetyOptions: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#fce7f3',
  },
  womenSafetyOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  womenOptionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  womenOptionDesc: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 1,
  },
  womenSafetyFeatures: {
    marginTop: 12,
    backgroundColor: '#fdf2f8',
    borderRadius: 12,
    padding: 14,
    gap: 8,
  },
  womenFeatureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  womenFeatureText: {
    fontSize: 13,
    color: '#9d174d',
  },
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  emergencySection: {
    backgroundColor: '#fef2f2',
    padding: 16,
    marginBottom: 8,
  },
  emergencyButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  sosButton: {
    flex: 1,
    backgroundColor: '#ef4444',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginRight: 8,
  },
  sosIcon: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  sosText: {
    color: '#fff',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '600',
  },
  policeButton: {
    flex: 1,
    backgroundColor: '#1e40af',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginRight: 8,
  },
  helplineButton: {
    flex: 1,
    backgroundColor: '#7c3aed',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  emergencyIcon: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  emergencyButtonText: {
    color: '#fff',
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
  },
  contactCount: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  manageButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 12,
  },
  manageButtonText: {
    fontSize: 16,
    color: '#2563eb',
    fontWeight: '500',
  },
  arrowIcon: {
    fontSize: 18,
    color: '#2563eb',
  },
  preferenceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  preferenceInfo: {
    flex: 1,
    marginRight: 12,
  },
  preferenceTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  preferenceDescription: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  tipNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  tipNumberText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563eb',
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  tipDescription: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
  },
  reportButton: {
    backgroundColor: '#fef2f2',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  reportButtonText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: '600',
  },
  supportButton: {
    backgroundColor: '#f3f4f6',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  supportButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '500',
  },
  bottomPadding: {
    height: 32,
  },
});
