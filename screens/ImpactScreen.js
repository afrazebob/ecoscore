import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';
import { layout } from '../constants/layout';
import { useAuth } from '../context/AuthContext';
import useDisposals from '../hooks/useDisposals';
import { POINTS_PER_BENEFIT, calculateImpact, getNextLevel, getBenefitProgress } from '../utils/gamification';
import ImpactCard from '../components/ImpactCard';
import PrimaryButton from '../components/PrimaryButton';
import ProgressBar from '../components/ProgressBar';

export default function ImpactScreen({ navigation }) {
  const { points, level } = useAuth();
  const { totalKg } = useDisposals();
  const { wasteKg, waterLiters } = calculateImpact(totalKg);
  const progress = getBenefitProgress(points);
  const next = getNextLevel(points);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ImpactCard value={`${wasteKg} kg`} label="Resíduos desviados do aterro" />
      <ImpactCard value={`${waterLiters} L`} label="Água preservada estimada" />

      <View style={styles.card}>
        <View style={styles.levelRow}>
          <Ionicons name={level.icon} size={28} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.levelLabel}>Nível atual</Text>
            <Text style={styles.levelName}>{level.name}</Text>
          </View>
        </View>
        {next && (
          <Text style={styles.next}>
            Faltam {next.minimum - points} pts para "{next.name}".
          </Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Próximo benefício</Text>
        <ProgressBar
          fraction={progress.fraction}
          caption={`${progress.currentPoints} / ${progress.target} pts a cada ${POINTS_PER_BENEFIT} pontos`}
        />
        <PrimaryButton
          title="Cupons e relatório de extensão"
          onPress={() => navigation.navigate('Coupons')}
          style={styles.button}
        />
      </View>

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Parcerias e Extensão Universitária</Text>
        <Text style={styles.noticeDesc}>
          A cada {POINTS_PER_BENEFIT} pontos acumulados com descartes validados, você pode emitir seu
          relatório para validação de horas de extensão acadêmica ou resgatar cupons de desconto.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { ...layout.content, padding: 16, gap: 12 },
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: 16, elevation: 2 },
  levelRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  levelLabel: { fontSize: 12, color: colors.textMuted },
  levelName: { fontSize: 16, fontWeight: 'bold', color: colors.primaryDark },
  next: { fontSize: 12, color: colors.textMuted, marginTop: 10 },
  sectionTitle: { fontSize: 14, fontWeight: 'bold', color: colors.text, marginBottom: 10 },
  button: { marginTop: 14 },
  notice: {
    backgroundColor: colors.tagBackground,
    borderWidth: 1,
    borderColor: colors.accentLight,
    borderRadius: 10,
    padding: 16,
  },
  noticeTitle: { fontWeight: 'bold', fontSize: 14, color: colors.primaryDark, marginBottom: 4 },
  noticeDesc: { fontSize: 13, color: colors.textBody, lineHeight: 18 },
});
