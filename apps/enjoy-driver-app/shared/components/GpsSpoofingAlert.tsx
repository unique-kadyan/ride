import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  Linking,
  Platform,
} from 'react-native';

interface GpsSpoofingAlertProps {
  visible: boolean;
  onDismiss: () => void;
  onRetry: () => void;
  message?: string;
}

export const GpsSpoofingAlert: React.FC<GpsSpoofingAlertProps> = ({
  visible,
  onDismiss,
  onRetry,
  message,
}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Scale in animation
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }).start();

      // Shake animation for warning icon
      Animated.sequence([
        Animated.delay(300),
        Animated.loop(
          Animated.sequence([
            Animated.timing(shakeAnim, {
              toValue: 10,
              duration: 100,
              useNativeDriver: true,
            }),
            Animated.timing(shakeAnim, {
              toValue: -10,
              duration: 100,
              useNativeDriver: true,
            }),
            Animated.timing(shakeAnim, {
              toValue: 0,
              duration: 100,
              useNativeDriver: true,
            }),
          ]),
          { iterations: 2 }
        ),
      ]).start();
    } else {
      scaleAnim.setValue(0);
    }
  }, [visible]);

  const openSettings = () => {
    if (Platform.OS === 'ios') {
      Linking.openURL('App-Prefs:Privacy&path=LOCATION');
    } else {
      Linking.openSettings();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.container,
            {
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Warning Icon */}
          <Animated.View
            style={[
              styles.iconContainer,
              {
                transform: [{ translateX: shakeAnim }],
              },
            ]}
          >
            <Text style={styles.warningIcon}>⚠️</Text>
          </Animated.View>

          {/* Title */}
          <Text style={styles.title}>Location Verification Failed</Text>

          {/* Message */}
          <Text style={styles.message}>
            {message ||
              "We detected that your GPS location doesn't match your network location. This may indicate GPS spoofing."}
          </Text>

          {/* Info Box */}
          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>Please ensure:</Text>
            <View style={styles.infoItem}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.infoText}>
                GPS/Location services are enabled
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.infoText}>
                No mock location apps are active
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.infoText}>
                Developer options mock location is disabled
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.infoText}>
                VPN is disabled (if using one)
              </Text>
            </View>
          </View>

          {/* Policy Note */}
          <Text style={styles.policyNote}>
            GPS spoofing violates our terms of service and may result in account
            suspension.
          </Text>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.settingsButton}
              onPress={openSettings}
            >
              <Text style={styles.settingsButtonText}>Open Settings</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.retryButton}
              onPress={onRetry}
            >
              <Text style={styles.retryButtonText}>Try Again</Text>
            </TouchableOpacity>
          </View>

          {/* Dismiss Link */}
          <TouchableOpacity onPress={onDismiss} style={styles.dismissLink}>
            <Text style={styles.dismissText}>Dismiss</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fef2f2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  warningIcon: {
    fontSize: 40,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 12,
  },
  message: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  infoBox: {
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 10,
  },
  infoItem: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  bullet: {
    fontSize: 14,
    color: '#6b7280',
    marginRight: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#6b7280',
    flex: 1,
  },
  policyNote: {
    fontSize: 12,
    color: '#ef4444',
    textAlign: 'center',
    marginBottom: 20,
    fontStyle: 'italic',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginBottom: 16,
  },
  settingsButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
  },
  settingsButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  retryButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#2563eb',
    alignItems: 'center',
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  dismissLink: {
    padding: 8,
  },
  dismissText: {
    fontSize: 14,
    color: '#9ca3af',
  },
});

export default GpsSpoofingAlert;
