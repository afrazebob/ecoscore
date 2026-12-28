import React from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';
import { layout } from '../constants/layout';
import { useAuth } from '../context/AuthContext';
import useEcopoints from '../hooks/useEcopoints';
import useLocation from '../hooks/useLocation';
import { distanceInMeters, formatDistance, hasCoordinates } from '../utils/geo';
import { deleteEcopoint } from '../services/ecopointsService';
import EcopointsMap from '../components/EcopointsMap';
import PrimaryButton from '../components/PrimaryButton';

function Info({ label, value }) {
  return (
    <View style={styles.info}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

export default function EcopointDetailScreen({ route, navigation }) {
  const { ecopointId } = route.params;
  const { user } = useAuth();
  const { ecopoints, loading } = useEcopoints();
  const { coords } = useLocation();
  const ecopoint = ecopoints.find((e) => e.id === ecopointId);

  if (!ecopoint) {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>{loading ? 'Carregando...' : 'Este ecoponto não existe mais.'}</Text>
        {!loading && <PrimaryButton title="Voltar" onPress={() => navigation.goBack()} />}
      </View>
    );
  }

  const isMine = ecopoint.createdBy === user.uid;
  const hasLocation = hasCoordinates(ecopoint);
  const distance = coords && hasLocation ? formatDistance(distanceInMeters(coords, ecopoint)) : '—';

  const openRoute = () => {
    Linking.openURL(
      `https://www.google.com/maps/dir/?api=1&destination=${ecopoint.latitude},${ecopoint.longitude}`
    ).catch(() => Alert.alert('Erro', 'Não foi possível abrir o aplicativo de mapas.'));
  };

  const confirmDeletion = () => {
    Alert.alert('Excluir ecoponto', `Deseja excluir "${ecopoint.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteEcopoint(ecopoint.id);
            navigation.goBack();
          } catch (e) {
            Alert.alert('Erro', 'Não foi possível excluir o ecoponto.');
          }
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {hasLocation && (
        <View style={styles.mapBox}>
          <EcopointsMap
            ecopoints={[ecopoint]}
            showUser={Boolean(coords)}
            region={{ latitude: ecopoint.latitude, longitude: ecopoint.longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 }}
          />
        </View>
      )}

      <Text style={styles.name}>{ecopoint.name}</Text>
      <Info label="Endereço" value={`${ecopoint.address}${ecopoint.neighborhood ? ` - ${ecopoint.neighborhood}` : ''}`} />
      <Info label="Horário" value={ecopoint.schedule || 'Não informado'} />
      <Info label="Materiais aceitos" value={(ecopoint.materials || []).join(', ')} />
      <Info label="Distância" value={distance} />

      <View style={styles.buttons}>
        {hasLocation && <PrimaryButton title="Traçar rota (GPS)" onPress={openRoute} />}
        <PrimaryButton title="Fazer check-in" onPress={() => navigation.navigate('CheckIn', { ecopointId: ecopoint.id })} />
        {isMine && (
          <>
            <PrimaryButton title="Editar ecoponto" variant="outline" onPress={() => navigation.navigate('EcopointForm', { ecopointId: ecopoint.id })} />
            <PrimaryButton title="Excluir ecoponto" variant="danger" onPress={confirmDeletion} />
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { ...layout.content, padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  empty: { color: colors.textMuted },
  mapBox: { height: 200, marginBottom: 14, borderRadius: 10, overflow: 'hidden' },
  name: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginBottom: 10 },
  info: { marginBottom: 10 },
  label: { fontSize: 12, color: colors.textMuted },
  value: { fontSize: 14, color: colors.text, marginTop: 2 },
  buttons: { gap: 8, marginTop: 8 },
});
