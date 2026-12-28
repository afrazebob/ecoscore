import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { colors } from '../constants/theme';
import { layout } from '../constants/layout';
import { useAuth } from '../context/AuthContext';
import useEcopoints from '../hooks/useEcopoints';
import useLocation from '../hooks/useLocation';
import { updateEcopoint, createEcopoint } from '../services/ecopointsService';
import FormInput from '../components/FormInput';
import MaterialPicker from '../components/MaterialPicker';
import PrimaryButton from '../components/PrimaryButton';

// Used to CREATE (no params) and EDIT (with ecopointId) a collaborative ecopoint.
export default function EcopointFormScreen({ route, navigation }) {
  const ecopointId = route.params?.ecopointId;
  const { user } = useAuth();
  const { ecopoints } = useEcopoints();
  const { coords, refresh, loading: fetchingLocation } = useLocation();

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [schedule, setSchedule] = useState('');
  const [materials, setMaterials] = useState([]);
  const [place, setPlace] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filled, setFilled] = useState(false);

  // When editing, loads the existing data only once.
  useEffect(() => {
    if (!ecopointId || filled) return;
    const e = ecopoints.find((x) => x.id === ecopointId);
    if (!e) return;
    setName(e.name);
    setAddress(e.address || '');
    setNeighborhood(e.neighborhood || '');
    setSchedule(e.schedule || '');
    setMaterials(e.materials || []);
    if (typeof e.latitude === 'number') setPlace({ latitude: e.latitude, longitude: e.longitude });
    setFilled(true);
  }, [ecopointId, ecopoints, filled]);

  // When creating, uses the current location as a suggestion.
  useEffect(() => {
    if (!ecopointId && coords && !place) setPlace(coords);
  }, [coords, ecopointId, place]);

  const fillCurrentLocation = async () => {
    const c = await refresh();
    if (c) setPlace(c);
    else Alert.alert('Localização', 'Não foi possível obter sua localização.');
  };

  const save = async () => {
    if (name.trim().length < 3) return Alert.alert('Atenção', 'Informe o nome do local.');
    if (!address.trim()) return Alert.alert('Atenção', 'Informe o endereço.');
    if (materials.length === 0) return Alert.alert('Atenção', 'Selecione ao menos um material aceito.');
    if (!place) return Alert.alert('Atenção', 'Defina a localização do ecoponto.');

    const payload = {
      name: name.trim(),
      address: address.trim(),
      neighborhood: neighborhood.trim(),
      schedule: schedule.trim(),
      materials,
      latitude: place.latitude,
      longitude: place.longitude,
    };
    setSaving(true);
    try {
      if (ecopointId) await updateEcopoint(ecopointId, payload);
      else await createEcopoint(payload, user);
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível salvar o ecoponto. Confira sua conexão e as regras do Firestore.');
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <FormInput label="Nome do local" value={name} onChangeText={setName} />
        <FormInput label="Endereço" value={address} onChangeText={setAddress} />
        <FormInput label="Bairro" value={neighborhood} onChangeText={setNeighborhood} />
        <Text style={styles.label}>Materiais aceitos</Text>
        <MaterialPicker selectedItems={materials} onChange={setMaterials} />
        <FormInput label="Horário de funcionamento" value={schedule} onChangeText={setSchedule} placeholder="Ex.: seg a sáb, 8h às 17h" />

        <Text style={styles.label}>Localização no mapa</Text>
        <Text style={styles.coordinates}>
          {place ? `${place.latitude.toFixed(5)}, ${place.longitude.toFixed(5)}` : 'Ainda não definida'}
        </Text>
        <PrimaryButton
          title="Usar minha localização atual"
          variant="outline"
          onPress={fillCurrentLocation}
          loading={fetchingLocation}
        />
        <Text style={styles.hint}>Vá até o ecoponto e toque no botão acima para marcar o ponto exato.</Text>

        <PrimaryButton title={ecopointId ? 'Salvar alterações' : 'Salvar'} onPress={save} loading={saving} style={styles.save} />
        <PrimaryButton title="Cancelar" variant="outline" onPress={() => navigation.goBack()} style={styles.cancel} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { ...layout.content, padding: 16 },
  label: { fontSize: 13, fontWeight: '600', color: colors.textBody, marginBottom: 6 },
  coordinates: { fontSize: 13, color: colors.text, marginBottom: 8 },
  hint: { fontSize: 12, color: colors.textMuted, marginTop: 6 },
  save: { marginTop: 20 },
  cancel: { marginTop: 8 },
});
