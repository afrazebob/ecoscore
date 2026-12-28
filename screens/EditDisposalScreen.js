import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import { colors } from '../constants/theme';
import { layout } from '../constants/layout';
import { MATERIALS } from '../constants/config';
import { updateDisposal, deleteDisposal } from '../services/disposalsService';
import { formatDateTime, parseNumber } from '../utils/format';
import FilterChips from '../components/FilterChips';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';

export default function EditDisposalScreen({ route, navigation }) {
  const { disposal } = route.params;
  const [material, setMaterial] = useState(disposal.material);
  const [quantity, setQuantity] = useState(String(disposal.quantityKg).replace('.', ','));
  const [saving, setSaving] = useState(false);

  const qty = parseNumber(quantity);
  const quantityValid = Number.isFinite(qty) && qty > 0 && qty <= 1000;

  const save = async () => {
    if (!quantityValid) return Alert.alert('Atenção', 'Informe uma quantidade entre 0,1 e 1000 kg.');
    setSaving(true);
    try {
      await updateDisposal(disposal.id, { material, quantityKg: qty });
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível salvar as alterações.');
      setSaving(false);
    }
  };

  const deleteItem = () => {
    Alert.alert('Excluir descarte', 'Tem certeza? Os pontos deste descarte serão removidos.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteDisposal(disposal);
            navigation.goBack();
          } catch (e) {
            Alert.alert('Erro', 'Não foi possível excluir o descarte.');
          }
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.info}>
        {disposal.ecopointName} · {formatDateTime(disposal.date)}
      </Text>
      <Text style={styles.label}>Material</Text>
      <FilterChips options={MATERIALS} selected={material} onSelect={setMaterial} />
      <FormInput label="Quantidade (kg)" value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" />
      <PrimaryButton title="Salvar alterações" onPress={save} loading={saving} disabled={!quantityValid} />
      <PrimaryButton title="Excluir descarte" variant="danger" onPress={deleteItem} style={styles.deleteItem} />
      <Text style={styles.warning}>Editar não altera os pontos já ganhos. A foto não pode ser trocada.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { ...layout.content, padding: 16 },
  info: { fontSize: 13, color: colors.textMuted, marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: colors.textBody, marginBottom: 6 },
  deleteItem: { marginTop: 8 },
  warning: { fontSize: 12, color: colors.textMuted, marginTop: 14, textAlign: 'center' },
});
