import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';
import { layout } from '../constants/layout';
import { formatDateTime } from '../utils/format';
import { photoSource } from '../utils/image';
import PrimaryButton from '../components/PrimaryButton';

function DetailRow({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export default function ReceiptScreen({ route, navigation }) {
  const { disposal } = route.params;
  const photo = photoSource(disposal.photoBase64);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.success}>
        <Ionicons name="checkmark-circle" size={56} color={colors.primary} />
        <Text style={styles.successTitle}>Descarte registrado!</Text>
        <Text style={styles.successSub}>Seus pontos já foram computados.</Text>
      </View>

      <View style={styles.card}>
        {photo ? <Image source={photo} style={styles.photo} /> : null}
        <View style={styles.details}>
          <DetailRow label="Ecoponto" value={disposal.ecopointName} />
          <DetailRow label="Material" value={disposal.material} />
          <DetailRow label="Quantidade" value={`${Number(disposal.quantityKg).toFixed(1)} kg`} />
          <DetailRow label="Data e hora" value={formatDateTime(disposal.date)} />
          <DetailRow label="Pontos ganhos" value={`+${disposal.xp} XP`} />
          <DetailRow label="Código" value={`#${String(disposal.id).slice(-6).toUpperCase()}`} />
        </View>
      </View>

      <PrimaryButton title="Voltar ao início" onPress={() => navigation.navigate('Tabs', { screen: 'Ecopoints' })} />
      <PrimaryButton
        title="Ver meu impacto"
        variant="outline"
        onPress={() => navigation.navigate('Tabs', { screen: 'Impact' })}
        style={styles.second}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { ...layout.content, padding: 16 },
  success: { alignItems: 'center', marginVertical: 12 },
  successTitle: { fontSize: 20, fontWeight: 'bold', color: colors.primaryDark, marginTop: 6 },
  successSub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  card: { backgroundColor: colors.surface, borderRadius: 12, overflow: 'hidden', marginBottom: 16, elevation: 2 },
  photo: { width: '100%', aspectRatio: 4 / 3, backgroundColor: colors.chip },
  details: { padding: 16, gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  rowLabel: { fontSize: 13, color: colors.textMuted },
  rowValue: { fontSize: 13, color: colors.text, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
  second: { marginTop: 8 },
});
