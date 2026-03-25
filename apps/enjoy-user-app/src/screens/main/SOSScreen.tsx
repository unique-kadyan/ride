import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Linking,
  Animated,
  Vibration,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../../navigation/MainNavigator';

type SOSScreenRouteProp = RouteProp<HomeStackParamList, 'SOS'>;
type SOSScreenNavigationProp = NativeStackNavigationProp<HomeStackParamList>;

type SOSStatus = 'idle' | 'countdown' | 'active' | 'responding' | 'resolved';

export default function SOSScreen() {
  const navigation = useNavigation<SOSScreenNavigationProp>();
  const route = useRoute<SOSScreenRouteProp>();
  const rideId = (route.params as any)?.rideId;

  const [sosStatus, setSOSStatus] = useState<SOSStatus>('idle');
  const [countdown, setCountdown] = useState(5);
  const [sosId, setSOSId] = useState<number | null>(null);
  const [contactsNotified, setContactsNotified] = useState(false);
  const [policeNotified, setPoliceNotified] = useState(false);
  const [locationShared, setLocationShared] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const countdownInterval = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (sosStatus === 'active') {
      // Start pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [sosStatus]);

  useEffect(() => {
    if (countdown === 0 && sosStatus === 'countdown') {
      triggerSOS();
    }
  }, [countdown, sosStatus]);

  const startSOSCountdown = () => {
    setSOSStatus('countdown');
    setCountdown(5);
    Vibration.vibrate([0, 200, 100, 200, 100, 200]);

    countdownInterval.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          if (countdownInterval.current) {
            clearInterval(countdownInterval.current);
          }
          return 0;
        }
        Vibration.vibrate(100);
        return prev - 1;
      });
    }, 1000);
  };

  const cancelCountdown = () => {
    if (countdownInterval.current) {
      clearInterval(countdownInterval.current);
    }
    setSOSStatus('idle');
    setCountdown(5);
    Vibration.cancel();
  };

  const triggerSOS = async () => {
    setSOSStatus('active');
    Vibration.vibrate([0, 500, 200, 500]);

    try {
      // In production, get actual location
      const location = {
        latitude: 28.6139,
        longitude: 77.209,
        address: 'Current Location',
      };

      // In production, call API
      // const response = await fetch('/api/safety/sos', {
      //   method: 'POST',
      //   body: JSON.stringify({
      //     rideId,
      //     userId: currentUserId,
      //     latitude: location.latitude,
      //     longitude: location.longitude,
      //     address: location.address,
      //     notifyPolice: true,
      //     notifyContacts: true,
      //   }),
      // });

      // Simulate API response
      setSOSId(12345);
      setContactsNotified(true);
      setLocationShared(true);

      // Simulate response after delay
      setTimeout(() => {
        setSOSStatus('responding');
      }, 3000);
    } catch (error) {
      Alert.alert('Error', 'Failed to trigger SOS. Please try again or call 100.');
    }
  };

  const cancelSOS = () => {
    Alert.alert(
      'Cancel SOS',
      'Are you sure you want to cancel the emergency alert?',
      [
        { text: 'Keep Active', style: 'cancel' },
        {
          text: 'Cancel SOS',
          style: 'destructive',
          onPress: async () => {
            try {
              // In production, call API to cancel
              // await fetch(`/api/safety/sos/${sosId}/cancel`, {...});
              setSOSStatus('resolved');
              setTimeout(() => navigation.goBack(), 2000);
            } catch (error) {
              Alert.alert('Error', 'Failed to cancel SOS');
            }
          },
        },
      ]
    );
  };

  const callPolice = () => {
    Linking.openURL('tel:100');
    setPoliceNotified(true);
  };

  const callWomenHelpline = () => {
    Linking.openURL('tel:181');
  };

  const renderIdleState = () => (
    <View style={styles.content}>
      <Text style={styles.title}>Emergency SOS</Text>
      <Text style={styles.subtitle}>
        Press and hold the button below to trigger an emergency alert.
        Your trusted contacts and our safety team will be notified.
      </Text>

      <TouchableOpacity
        style={styles.sosButton}
        onLongPress={startSOSCountdown}
        delayLongPress={500}
      >
        <Text style={styles.sosButtonText}>SOS</Text>
        <Text style={styles.sosButtonSubtext}>Hold to activate</Text>
      </TouchableOpacity>

      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.quickActionButton} onPress={callPolice}>
          <Text style={styles.quickActionNumber}>100</Text>
          <Text style={styles.quickActionText}>Call Police</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickActionButton} onPress={callWomenHelpline}>
          <Text style={styles.quickActionNumber}>181</Text>
          <Text style={styles.quickActionText}>Women Helpline</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Text style={styles.backButtonText}>Go Back</Text>
      </TouchableOpacity>
    </View>
  );

  const renderCountdownState = () => (
    <View style={styles.content}>
      <Text style={styles.countdownTitle}>Triggering SOS in...</Text>
      <View style={styles.countdownCircle}>
        <Text style={styles.countdownNumber}>{countdown}</Text>
      </View>
      <Text style={styles.countdownSubtext}>
        Tap below to cancel
      </Text>

      <TouchableOpacity style={styles.cancelCountdownButton} onPress={cancelCountdown}>
        <Text style={styles.cancelCountdownText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );

  const renderActiveState = () => (
    <View style={styles.content}>
      <Animated.View style={[styles.activeCircle, { transform: [{ scale: pulseAnim }] }]}>
        <Text style={styles.activeText}>SOS</Text>
        <Text style={styles.activeSubtext}>ACTIVE</Text>
      </Animated.View>

      <Text style={styles.activeTitle}>Emergency Alert Active</Text>
      <Text style={styles.activeDescription}>
        Help is on the way. Stay calm and stay connected.
      </Text>

      <View style={styles.statusList}>
        <View style={styles.statusItem}>
          <View style={[styles.statusDot, locationShared && styles.statusDotActive]} />
          <Text style={styles.statusText}>
            {locationShared ? 'Location shared' : 'Sharing location...'}
          </Text>
        </View>
        <View style={styles.statusItem}>
          <View style={[styles.statusDot, contactsNotified && styles.statusDotActive]} />
          <Text style={styles.statusText}>
            {contactsNotified ? 'Contacts notified' : 'Notifying contacts...'}
          </Text>
        </View>
        <View style={styles.statusItem}>
          <View style={[styles.statusDot, policeNotified && styles.statusDotActive]} />
          <Text style={styles.statusText}>
            {policeNotified ? 'Police notified' : 'Tap to call police'}
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.callPoliceButton} onPress={callPolice}>
        <Text style={styles.callPoliceText}>Call Police (100)</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.cancelSOSButton} onPress={cancelSOS}>
        <Text style={styles.cancelSOSText}>Cancel SOS</Text>
      </TouchableOpacity>
    </View>
  );

  const renderRespondingState = () => (
    <View style={styles.content}>
      <View style={styles.respondingCircle}>
        <Text style={styles.respondingIcon}>*</Text>
      </View>

      <Text style={styles.respondingTitle}>Safety Team Responding</Text>
      <Text style={styles.respondingDescription}>
        Our safety team has received your alert and is coordinating assistance.
        Stay on this screen for updates.
      </Text>

      <View style={styles.statusList}>
        <View style={styles.statusItem}>
          <View style={[styles.statusDot, styles.statusDotActive]} />
          <Text style={styles.statusText}>Alert received by safety team</Text>
        </View>
        <View style={styles.statusItem}>
          <View style={[styles.statusDot, styles.statusDotActive]} />
          <Text style={styles.statusText}>Contacts have been notified</Text>
        </View>
        <View style={styles.statusItem}>
          <View style={[styles.statusDot, styles.statusDotPending]} />
          <Text style={styles.statusText}>Coordinating local assistance</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.callPoliceButton} onPress={callPolice}>
        <Text style={styles.callPoliceText}>Call Police (100)</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.cancelSOSButton} onPress={cancelSOS}>
        <Text style={styles.cancelSOSText}>I&apos;m Safe - Cancel Alert</Text>
      </TouchableOpacity>
    </View>
  );

  const renderResolvedState = () => (
    <View style={styles.content}>
      <View style={styles.resolvedCircle}>
        <Text style={styles.resolvedIcon}>OK</Text>
      </View>

      <Text style={styles.resolvedTitle}>SOS Alert Cancelled</Text>
      <Text style={styles.resolvedDescription}>
        Your emergency alert has been cancelled. We&apos;re glad you&apos;re safe.
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {sosStatus === 'idle' && renderIdleState()}
      {sosStatus === 'countdown' && renderCountdownState()}
      {sosStatus === 'active' && renderActiveState()}
      {sosStatus === 'responding' && renderRespondingState()}
      {sosStatus === 'resolved' && renderResolvedState()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#9ca3af',
    textAlign: 'center',
    marginBottom: 48,
    lineHeight: 24,
  },
  sosButton: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: 48,
  },
  sosButtonText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
  },
  sosButtonSubtext: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  quickActions: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  quickActionButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    marginHorizontal: 8,
    alignItems: 'center',
  },
  quickActionNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  quickActionText: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
  backButton: {
    padding: 16,
    marginTop: 24,
  },
  backButtonText: {
    fontSize: 16,
    color: '#6b7280',
  },
  countdownTitle: {
    fontSize: 24,
    color: '#fff',
    marginBottom: 32,
  },
  countdownCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  countdownNumber: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#fff',
  },
  countdownSubtext: {
    fontSize: 16,
    color: '#9ca3af',
    marginBottom: 24,
  },
  cancelCountdownButton: {
    backgroundColor: '#374151',
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 12,
  },
  cancelCountdownText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  activeCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  activeText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
  },
  activeSubtext: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  activeTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  activeDescription: {
    fontSize: 16,
    color: '#9ca3af',
    textAlign: 'center',
    marginBottom: 32,
  },
  statusList: {
    width: '100%',
    marginBottom: 32,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#374151',
    marginRight: 12,
  },
  statusDotActive: {
    backgroundColor: '#22c55e',
  },
  statusDotPending: {
    backgroundColor: '#eab308',
  },
  statusText: {
    fontSize: 16,
    color: '#d1d5db',
  },
  callPoliceButton: {
    backgroundColor: '#1e40af',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 16,
    width: '100%',
    alignItems: 'center',
  },
  callPoliceText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  cancelSOSButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#6b7280',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  cancelSOSText: {
    fontSize: 16,
    color: '#9ca3af',
  },
  respondingCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#22c55e',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  respondingIcon: {
    fontSize: 48,
    color: '#fff',
  },
  respondingTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  respondingDescription: {
    fontSize: 16,
    color: '#9ca3af',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  resolvedCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#22c55e',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  resolvedIcon: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
  },
  resolvedTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  resolvedDescription: {
    fontSize: 16,
    color: '#9ca3af',
    textAlign: 'center',
  },
});
