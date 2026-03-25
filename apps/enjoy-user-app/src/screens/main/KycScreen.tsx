import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface KycStep {
  id: string;
  title: string;
  description: string;
  icon: string;
  status: 'pending' | 'completed' | 'in_progress';
}

export default function KycScreen() {
  const [steps, setSteps] = useState<KycStep[]>([
    {
      id: 'aadhaar',
      title: 'Aadhaar Card',
      description: 'Upload front & back of your Aadhaar',
      icon: '🪪',
      status: 'pending',
    },
    {
      id: 'selfie',
      title: 'Selfie Verification',
      description: 'Take a clear selfie for identity match',
      icon: '🤳',
      status: 'pending',
    },
    {
      id: 'address',
      title: 'Address Proof',
      description: 'Upload utility bill or bank statement',
      icon: '🏠',
      status: 'pending',
    },
  ]);

  const progress = steps.filter(s => s.status === 'completed').length / steps.length;
  const progressAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const handleStepPress = (step: KycStep) => {
    if (step.status === 'completed') {
      Alert.alert('Already Completed', 'This step has been verified.');
      return;
    }
    // Navigate to upload screen
    Alert.alert('Upload', `Upload your ${step.title}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return '#22c55e';
      case 'in_progress':
        return '#f59e0b';
      default:
        return '#d1d5db';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return '✓';
      case 'in_progress':
        return '•••';
      default:
        return '○';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Verify Your Identity</Text>
          <Text style={styles.subtitle}>
            Complete KYC to unlock all features and ensure a safe ride experience
          </Text>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  width: progressAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {Math.round(progress * 100)}% Complete
          </Text>
        </View>

        {/* Steps */}
        <View style={styles.stepsContainer}>
          {steps.map((step, index) => (
            <TouchableOpacity
              key={step.id}
              style={styles.stepCard}
              onPress={() => handleStepPress(step)}
              activeOpacity={0.7}
            >
              <View style={styles.stepIconContainer}>
                <Text style={styles.stepIcon}>{step.icon}</Text>
              </View>

              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.stepDescription}>{step.description}</Text>
              </View>

              <View
                style={[
                  styles.stepStatus,
                  { backgroundColor: getStatusColor(step.status) + '20' },
                ]}
              >
                <Text
                  style={[
                    styles.stepStatusText,
                    { color: getStatusColor(step.status) },
                  ]}
                >
                  {getStatusIcon(step.status)}
                </Text>
              </View>

              {/* Connector line */}
              {index < steps.length - 1 && (
                <View style={styles.connector}>
                  <View
                    style={[
                      styles.connectorLine,
                      step.status === 'completed' && styles.connectorLineActive,
                    ]}
                  />
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Benefits */}
        <View style={styles.benefitsContainer}>
          <Text style={styles.benefitsTitle}>Why Verify?</Text>
          <View style={styles.benefitRow}>
            <Text style={styles.benefitIcon}>🔒</Text>
            <Text style={styles.benefitText}>Enhanced account security</Text>
          </View>
          <View style={styles.benefitRow}>
            <Text style={styles.benefitIcon}>💳</Text>
            <Text style={styles.benefitText}>Access to all payment methods</Text>
          </View>
          <View style={styles.benefitRow}>
            <Text style={styles.benefitIcon}>🚗</Text>
            <Text style={styles.benefitText}>Priority driver matching</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    padding: 20,
    paddingTop: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    lineHeight: 24,
  },
  progressContainer: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2563eb',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 8,
    textAlign: 'right',
  },
  stepsContainer: {
    paddingHorizontal: 20,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  stepIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  stepIcon: {
    fontSize: 24,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 14,
    color: '#6b7280',
  },
  stepStatus: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepStatusText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  connector: {
    position: 'absolute',
    left: 44,
    top: 66,
    height: 24,
  },
  connectorLine: {
    width: 2,
    height: '100%',
    backgroundColor: '#e5e7eb',
  },
  connectorLineActive: {
    backgroundColor: '#22c55e',
  },
  benefitsContainer: {
    margin: 20,
    backgroundColor: '#eff6ff',
    borderRadius: 16,
    padding: 20,
  },
  benefitsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e40af',
    marginBottom: 16,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  benefitIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  benefitText: {
    fontSize: 14,
    color: '#374151',
  },
});
