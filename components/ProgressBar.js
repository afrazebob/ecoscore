import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';

export default function ProgressBar({ fraction, caption }) {
  const width = `${Math.max(0, Math.min(1, fraction)) * 100}%`;
  return (
    <View>
      <View style={styles.track}>
        <View style={[styles.filled, { width: width }]} />
      </View>
      {caption ? <Text style={styles.caption}>{caption}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 10, backgroundColor: colors.chip, borderRadius: 5, overflow: 'hidden' },
  filled: { height: '100%', backgroundColor: colors.primary, borderRadius: 5 },
  caption: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
});
