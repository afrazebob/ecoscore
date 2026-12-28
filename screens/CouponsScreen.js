import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';
import { layout } from '../constants/layout';
import { useAuth } from '../context/AuthContext';
import useDisposals from '../hooks/useDisposals';
import { COUPONS, listenToRedemptions, redeemCoupon } from '../services/couponsService';
import { generateExtensionReport } from '../services/reportService';
import { formatDate } from '../utils/format';
import { HOURS_PER_BENEFIT, POINTS_PER_BENEFIT, getExtensionHours } from '../utils/gamification';
import PrimaryButton from '../components/PrimaryButton';

export default function CouponsScreen() {
  const { user, profile, points, balance } = useAuth();
  const { disposals } = useDisposals();
  const [redemptions, setRedemptions] = useState([]);
  const [generating, setGenerating] = useState(false);

  useEffect(() => listenToRedemptions(user.uid, setRedemptions, () => {}), [user.uid]);

  const redeem = (coupon) => {
    Alert.alert('Resgatar cupom', `${coupon.title}\nCusto: ${coupon.cost} pontos.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Resgatar',
        onPress: async () => {
          try {
            const r = await redeemCoupon(user, coupon);
            Alert.alert('Cupom resgatado!', `Seu código: ${r.code}`);
          } catch (e) {
            Alert.alert('Erro', 'Não foi possível resgatar o cupom.');
          }
        },
      },
    ]);
  };

  const generateReport = async () => {
    setGenerating(true);
    try {
      await generateExtensionReport({ profile, disposals });
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível gerar o relatório.');
    } finally {
      setGenerating(false);
    }
  };

  const hours = getExtensionHours(points);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.balanceBox}>
        <Text style={styles.balanceLabel}>Seu saldo para cupons</Text>
        <Text style={styles.balance}>{balance} pts</Text>
      </View>

      <Text style={styles.section}>Cupons de parceiros</Text>
      {COUPONS.map((c) => (
        <View key={c.id} style={styles.card}>
          <View style={{ flex: 1 }}>
            <Text style={styles.couponTitle}>{c.title}</Text>
            <Text style={styles.couponCost}>Custa {c.cost} pts</Text>
          </View>
          <PrimaryButton title="Resgatar" onPress={() => redeem(c)} disabled={balance < c.cost} style={styles.smallButton} />
        </View>
      ))}

      {redemptions.length > 0 && (
        <>
          <Text style={styles.section}>Meus cupons</Text>
          {redemptions.map((r) => (
            <View key={r.id} style={styles.card}>
              <View style={{ flex: 1 }}>
                <Text style={styles.couponTitle}>{r.title}</Text>
                <Text style={styles.couponCost}>{formatDate(r.date)}</Text>
              </View>
              <Text style={styles.code}>{r.code}</Text>
            </View>
          ))}
        </>
      )}

      <Text style={styles.section}>Horas de extensão</Text>
      <View style={styles.columnCard}>
        <Text style={styles.couponCost}>
          {HOURS_PER_BENEFIT} h a cada {POINTS_PER_BENEFIT} pontos validados. Você tem {hours} h disponível(is).
        </Text>
        <PrimaryButton
          title="Gerar relatório (PDF)"
          onPress={generateReport}
          loading={generating}
          disabled={points < POINTS_PER_BENEFIT}
          style={styles.reportButton}
        />
        {points < POINTS_PER_BENEFIT && (
          <Text style={styles.warning}>Disponível a partir de {POINTS_PER_BENEFIT} pontos.</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { ...layout.content, padding: 16 },
  balanceBox: { backgroundColor: colors.primaryDark, borderRadius: 12, padding: 16, alignItems: 'center' },
  balanceLabel: { color: colors.accentLight, fontSize: 13 },
  balance: { color: '#ffffff', fontSize: 30, fontWeight: 'bold', marginTop: 4 },
  section: { fontSize: 15, fontWeight: 'bold', color: colors.text, marginTop: 20, marginBottom: 8 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  columnCard: { backgroundColor: colors.surface, borderRadius: 10, padding: 12 },
  couponTitle: { fontSize: 14, fontWeight: 'bold', color: colors.text },
  couponCost: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  code: { fontSize: 13, fontWeight: 'bold', color: colors.primary },
  smallButton: { minHeight: 40, paddingHorizontal: 14, paddingVertical: 8 },
  reportButton: { marginTop: 12 },
  warning: { fontSize: 12, color: colors.textMuted, textAlign: 'center', marginTop: 8 },
});
