import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../constants/theme';
import PrimaryButton from './PrimaryButton';

export default function EcopointCard({ ecopoint, distance, onPress, onCheckIn }) {
  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress} style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{ecopoint.name}</Text>
        {distance ? <Text style={styles.distance}>{distance}</Text> : null}
      </View>
      <Text style={styles.address}>{ecopoint.address}</Text>
      {ecopoint.origin === 'user' ? <Text style={styles.collab}>Indicado por usuário</Text> : null}

      <View style={styles.tags}>
        {(ecopoint.materials || []).map((material) => (
          <View key={material} style={styles.tag}>
            <Text style={styles.tagText}>{material}</Text>
          </View>
        ))}
      </View>

      <PrimaryButton title="Realizar Check-in de Descarte" onPress={onCheckIn} style={styles.button} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { fontSize: 16, fontWeight: 'bold', color: colors.text, flex: 1 },
  distance: { fontSize: 12, color: colors.primary, fontWeight: 'bold' },
  address: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  collab: { fontSize: 11, color: colors.primary, marginTop: 2, fontStyle: 'italic' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8, gap: 4 },
  tag: {
    backgroundColor: colors.tagBackground,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.accentLight,
  },
  tagText: { fontSize: 11, color: colors.tagText },
  button: { marginTop: 12 },
});
