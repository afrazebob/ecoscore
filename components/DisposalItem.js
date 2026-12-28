import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../constants/theme';
import { formatDateTime } from '../utils/format';
import { photoSource } from '../utils/image';

export default function DisposalItem({ disposal, onPress, onEdit, onDelete }) {
  const photo = photoSource(disposal.photoBase64);
  return (
    <View style={styles.item}>
      <TouchableOpacity style={styles.main} onPress={onPress} activeOpacity={0.8}>
        {photo ? <Image source={photo} style={styles.thumb} /> : <View style={styles.thumb} />}
        <View style={styles.info}>
          <Text style={styles.title}>
            {disposal.material} · {Number(disposal.quantityKg).toFixed(1)} kg
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {disposal.ecopointName}
          </Text>
          <Text style={styles.subtitle}>
            {formatDateTime(disposal.date)} · +{disposal.xp} XP
          </Text>
        </View>
      </TouchableOpacity>
      {onEdit || onDelete ? (
        <View style={styles.actions}>
          {onEdit ? (
            <TouchableOpacity onPress={onEdit} style={styles.action}>
              <Text style={styles.actionText}>Editar</Text>
            </TouchableOpacity>
          ) : null}
          {onDelete ? (
            <TouchableOpacity onPress={onDelete} style={styles.action}>
              <Text style={[styles.actionText, { color: colors.danger }]}>Excluir</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { backgroundColor: colors.surface, borderRadius: 10, padding: 10, marginBottom: 10 },
  main: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  thumb: { width: 56, height: 56, borderRadius: 8, backgroundColor: colors.chip },
  info: { flex: 1 },
  title: { fontSize: 14, fontWeight: 'bold', color: colors.text },
  subtitle: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 6 },
  action: { paddingHorizontal: 10, paddingVertical: 8 },
  actionText: { fontSize: 13, fontWeight: '600', color: colors.primary },
});
