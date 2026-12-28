import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';

// App logo: leaf inside a circle, optionally followed by the app name.
export default function Logo({ size = 64, showName = true, inlineName = false, light = false }) {
  const nameColor = light ? colors.accent : colors.primaryDark;
  return (
    <View
      style={[styles.container, inlineName && styles.row]}
      accessible
      accessibilityRole="image"
      accessibilityLabel="EcoScore"
    >
      <View
        style={[
          styles.circle,
          { width: size, height: size, borderRadius: size / 2 },
          light && styles.circleLight,
        ]}
      >
        <Ionicons name="leaf" size={size * 0.55} color={light ? colors.primaryDark : '#ffffff'} />
      </View>
      {showName && <Text style={[styles.name, { color: nameColor, fontSize: size * 0.45 }]}>EcoScore</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 8 },
  row: { flexDirection: 'row', gap: 10 },
  circle: { backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  circleLight: { backgroundColor: colors.accent },
  name: { fontWeight: 'bold' },
});
