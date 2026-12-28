import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';
import { layout } from '../constants/layout';
import useDisposals from '../hooks/useDisposals';
import { deleteDisposal } from '../services/disposalsService';
import DisposalItem from '../components/DisposalItem';
import FilterChips from '../components/FilterChips';
import PrimaryButton from '../components/PrimaryButton';

const PERIODS = { Todos: null, '7 dias': 7, '30 dias': 30 };

export default function DisposalsScreen({ navigation }) {
  const { disposals, loading } = useDisposals();
  const [period, setPeriod] = useState('Todos');

  const list = useMemo(() => {
    const days = PERIODS[period];
    if (!days) return disposals;
    const limit = Date.now() - days * 24 * 60 * 60 * 1000;
    return disposals.filter((d) => new Date(d.date).getTime() >= limit);
  }, [disposals, period]);

  const confirmDeletion = (d) => {
    Alert.alert('Excluir descarte', `Excluir o descarte de ${d.material}? Os ${d.xp} XP dele serão removidos.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () =>
          deleteDisposal(d).catch(() => Alert.alert('Erro', 'Não foi possível excluir o descarte.')),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <FilterChips options={Object.keys(PERIODS)} selected={period} onSelect={setPeriod} />
        <PrimaryButton
          title="+ Novo descarte (escolher ecoponto)"
          variant="outline"
          onPress={() => navigation.navigate('Ecopoints')}
        />
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} />
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>Nenhum descarte neste período.</Text>}
          renderItem={({ item }) => (
            <DisposalItem
              disposal={item}
              onPress={() => navigation.navigate('Receipt', { disposal: item })}
              onEdit={() => navigation.navigate('EditDisposal', { disposal: item })}
              onDelete={() => confirmDeletion(item)}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  topBar: { ...layout.content, padding: 16, paddingBottom: 4, gap: 4 },
  list: { ...layout.content, padding: 16 },
  empty: { textAlign: 'center', color: colors.textMuted, marginTop: 24 },
});
