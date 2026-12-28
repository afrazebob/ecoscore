import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { colors } from '../constants/theme';

// variant: 'solid' | 'outline' | 'danger'
export default function PrimaryButton({ title, onPress, variant = 'solid', disabled, loading, style }) {
  const outline = variant === 'outline';
  const danger = variant === 'danger';
  const inactive = disabled || loading;
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={inactive}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: Boolean(inactive), busy: Boolean(loading) }}
      style={[
        styles.button,
        outline ? styles.outline : danger ? styles.danger : styles.solid,
        inactive && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={outline ? colors.primary : '#ffffff'} />
      ) : (
        <Text style={[styles.text, outline && styles.textOutline, danger && styles.textDanger]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 48, paddingVertical: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  solid: { backgroundColor: colors.primary },
  outline: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.primary },
  danger: { backgroundColor: colors.dangerBackground, borderWidth: 1.5, borderColor: colors.danger },
  disabled: { opacity: 0.55 },
  text: { color: '#ffffff', fontWeight: '600', fontSize: 14 },
  textOutline: { color: colors.primary },
  textDanger: { color: colors.danger },
});
