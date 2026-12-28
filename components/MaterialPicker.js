import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../constants/theme';
import { MATERIALS } from '../constants/config';

// Multiple selection of materials.
export default function MaterialPicker({ selectedItems, onChange, options = MATERIALS }) {
  const toggle = (m) =>
    onChange(selectedItems.includes(m) ? selectedItems.filter((x) => x !== m) : [...selectedItems, m]);
  return (
    <View style={styles.container}>
      {options.map((m) => {
        const isActive = selectedItems.includes(m);
        return (
          <TouchableOpacity key={m} style={[styles.chip, isActive && styles.chipActive]} onPress={() => toggle(m)} accessibilityRole="checkbox" accessibilityState={{ checked: isActive }}>
            <Text style={[styles.text, isActive && styles.textActive]}>{m}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, backgroundColor: colors.chip },
  chipActive: { backgroundColor: colors.primary },
  text: { fontSize: 12, color: colors.textChip, fontWeight: '500' },
  textActive: { color: '#ffffff', fontWeight: 'bold' },
});
