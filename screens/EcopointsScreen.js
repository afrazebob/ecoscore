import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';
import { layout } from '../constants/layout';
import { FILTERS } from '../data/ecopoints';
import { useAuth } from '../context/AuthContext';
import useEcopoints from '../hooks/useEcopoints';
import useLocation from '../hooks/useLocation';
import { loadSampleEcopoints } from '../services/ecopointsService';
import { distanceInMeters, formatDistance, hasCoordinates } from '../utils/geo';
import { normalizeText } from '../utils/format';
import EcopointCard from '../components/EcopointCard';
import FilterChips from '../components/FilterChips';
import FormInput from '../components/FormInput';
import EcopointsMap from '../components/EcopointsMap';
import PrimaryButton from '../components/PrimaryButton';

export default function EcopointsScreen({ navigation, route }) {
  const { user } = useAuth();
  const { ecopoints, loading, offline } = useEcopoints();
  const { coords } = useLocation();
  const [filter, setFilter] = useState('Todos');
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState('Lista');
  const [seeding, setSeeding] = useState(false);

  // Coming from the "Can I recycle?" screen, the list opens already filtered by material.
  useEffect(() => {
    const initial = route.params?.initialFilter;
    if (initial && FILTERS.includes(initial)) setFilter(initial);
  }, [route.params?.initialFilter]);

  const list = useMemo(() => {
    const term = normalizeText(search);
    return ecopoints
      .filter((e) => filter === 'Todos' || (e.materials || []).includes(filter))
      .filter(
        (e) =>
          !term ||
          normalizeText(e.name).includes(term) ||
          normalizeText(e.neighborhood).includes(term) ||
          normalizeText(e.address).includes(term)
      )
      .map((e) => ({
        ...e,
        distanceM: coords && hasCoordinates(e) ? distanceInMeters(coords, e) : null,
      }))
      .sort((a, b) => (a.distanceM ?? 1e12) - (b.distanceM ?? 1e12));
  }, [ecopoints, filter, search, coords]);

  const openDetails = (e) => navigation.navigate('EcopointDetail', { ecopointId: e.id });

  const seedSamples = async () => {
    setSeeding(true);
    try {
      await loadSampleEcopoints(user);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível carregar os ecopontos de exemplo. Confira as regras do Firestore.');
    } finally {
      setSeeding(false);
    }
  };

  const databaseEmpty = !loading && ecopoints.length === 0;

  return (
    <View style={styles.container}>
      {offline && (
        <View style={styles.warning}>
          <Text style={styles.warningText}>Sem conexão: exibindo os últimos dados salvos no aparelho.</Text>
        </View>
      )}

      <View style={styles.controls}>
        <FormInput value={search} onChangeText={setSearch} placeholder="Buscar por nome ou bairro" style={styles.search} />
        <FilterChips options={FILTERS} selected={filter} onSelect={setFilter} />
        <View style={styles.row}>
          <FilterChips options={['Lista', 'Mapa']} selected={mode} onSelect={setMode} />
          <PrimaryButton
            title="+ Indicar ecoponto"
            variant="outline"
            onPress={() => navigation.navigate('EcopointForm')}
            style={styles.suggestButton}
          />
        </View>
      </View>

      {loading && <ActivityIndicator color={colors.primary} style={{ marginVertical: 8 }} />}

      {databaseEmpty ? (
        <View style={styles.emptyBox}>
          <Text style={styles.empty}>Ainda não há ecopontos cadastrados no banco de dados.</Text>
          <PrimaryButton title="Carregar ecopontos de exemplo" onPress={seedSamples} loading={seeding} />
          <Text style={styles.hint}>Ou toque em "+ Indicar ecoponto" para cadastrar o primeiro.</Text>
        </View>
      ) : mode === 'Lista' ? (
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>Nenhum ecoponto encontrado.</Text>}
          renderItem={({ item }) => (
            <EcopointCard
              ecopoint={item}
              distance={formatDistance(item.distanceM)}
              onPress={() => openDetails(item)}
              onCheckIn={() => navigation.navigate('CheckIn', { ecopointId: item.id })}
            />
          )}
        />
      ) : (
        <View style={styles.mapBox}>
          <EcopointsMap ecopoints={list} showUser={Boolean(coords)} onPick={openDetails} />
          <Text style={styles.hint}>Toque em um marcador e depois no balão para ver detalhes.</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  warning: { backgroundColor: colors.dangerBackground, paddingVertical: 6, paddingHorizontal: 16 },
  warningText: { fontSize: 12, color: colors.danger, textAlign: 'center' },
  controls: { ...layout.content, paddingHorizontal: 16, paddingTop: 12 },
  search: { minHeight: 44 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  suggestButton: { minHeight: 34, paddingVertical: 6, paddingHorizontal: 12 },
  list: { ...layout.content, paddingHorizontal: 16, paddingBottom: 16 },
  empty: { textAlign: 'center', color: colors.textMuted, marginVertical: 16 },
  emptyBox: { ...layout.content, padding: 16, gap: 8 },
  mapBox: { ...layout.content, flex: 1, paddingHorizontal: 16, paddingBottom: 16 },
  hint: { fontSize: 12, color: colors.textMuted, textAlign: 'center', marginTop: 6 },
});
