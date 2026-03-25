import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

interface AppLogoProps {
  size?: 'small' | 'medium' | 'large';
  showText?: boolean;
  light?: boolean;
}

const SIZES = {
  small: { icon: 40, fontSize: 18, tagline: 10, gap: 6 },
  medium: { icon: 64, fontSize: 28, tagline: 13, gap: 8 },
  large: { icon: 100, fontSize: 36, tagline: 15, gap: 10 },
};

// eslint-disable-next-line @typescript-eslint/no-require-imports
const iconImage = require('../../assets/icon.png');

export default function AppLogo({ size = 'medium', showText = true, light = false }: AppLogoProps) {
  const s = SIZES[size];
  const textColor = light ? '#fff' : '#111827';
  const accentColor = '#2563eb';

  return (
    <View style={styles.container}>
      <Image
        source={iconImage}
        style={{ width: s.icon, height: s.icon, borderRadius: s.icon * 0.2 }}
        resizeMode="contain"
      />

      {showText && (
        <View style={{ marginTop: s.gap }}>
          <Text style={[styles.brandName, { fontSize: s.fontSize, color: textColor }]}>
            Enjoy<Text style={{ color: accentColor }}>Ride</Text>
          </Text>
          {size !== 'small' && (
            <Text style={[styles.tagline, { fontSize: s.tagline, color: light ? 'rgba(255,255,255,0.7)' : '#6b7280' }]}>
              Your ride, your way
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  brandName: {
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  tagline: {
    textAlign: 'center',
    marginTop: 2,
  },
});
