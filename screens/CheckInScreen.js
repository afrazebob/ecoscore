import React, { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../constants/theme';
import { layout } from '../constants/layout';
import { CHECKIN_RADIUS_METERS, VALIDATE_GPS } from '../constants/config';
import { useAuth } from '../context/AuthContext';
import useEcopoints from '../hooks/useEcopoints';
import useLocation from '../hooks/useLocation';
import { createDisposal } from '../services/disposalsService';
import { XP_PER_CHECKIN } from '../utils/gamification';
import { distanceInMeters, formatDistance, hasCoordinates } from '../utils/geo';
import { parseNumber } from '../utils/format';
import { photoSource, preparePhoto } from '../utils/image';
import FilterChips from '../components/FilterChips';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';

// In development the gallery option appears so the flow can be tested on emulators without a camera.
const ALLOW_GALLERY = __DEV__;

export default function CheckInScreen({ route, navigation }) {
  const { ecopointId } = route.params;
  const { user } = useAuth();
  const { ecopoints } = useEcopoints();
  const { coords, error: gpsError, loading: fetchingGps, refresh } = useLocation();
  const ecopoint = ecopoints.find((e) => e.id === ecopointId);

  const [material, setMaterial] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [photo, setPhoto] = useState(null); // { base64 }
  const [sending, setSending] = useState(false);

  if (!ecopoint) {
    return (
      <View style={styles.center}>
        <Text style={styles.hint}>Ecoponto não encontrado.</Text>
      </View>
    );
  }

  const distance = coords && hasCoordinates(ecopoint) ? distanceInMeters(coords, ecopoint) : null;
  const withinRadius = !VALIDATE_GPS || (distance != null && distance <= CHECKIN_RADIUS_METERS);
  const qty = parseNumber(quantity);
  const quantityValid = Number.isFinite(qty) && qty > 0 && qty <= 1000;

  const processPhoto = async (result) => {
    if (result.canceled) return;
    try {
      setPhoto(await preparePhoto(result.assets[0].uri));
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível processar a foto.');
    }
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permissão necessária', 'Precisamos da câmera para registrar a foto do descarte.');
      return;
    }
    try {
      await processPhoto(await ImagePicker.launchCameraAsync({ quality: 0.7 }));
    } catch (e) {
      Alert.alert('Câmera indisponível', 'Não foi possível abrir a câmera neste dispositivo.');
    }
  };

  const pickFromGallery = async () => processPhoto(await ImagePicker.launchImageLibraryAsync({ quality: 0.7 }));

  const confirm = async () => {
    setSending(true);
    try {
      const disposal = await createDisposal({
        user,
        ecopoint,
        material,
        quantityKg: qty,
        photoBase64: photo.base64,
      });
      navigation.replace('Receipt', { disposal });
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível registrar o descarte. Confira sua conexão e tente novamente.');
      setSending(false);
    }
  };

  const ready = Boolean(material && quantityValid && photo && withinRadius);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.card}>
        <Text style={styles.ecoName}>{ecopoint.name}</Text>
        <Text style={styles.ecoAddress}>{ecopoint.address}</Text>
      </View>

      <View style={[styles.gps, withinRadius ? styles.gpsOk : styles.gpsError]}>
        <Text style={styles.gpsText}>
          {!VALIDATE_GPS
            ? 'Validação por GPS desativada (modo de teste).'
            : fetchingGps
            ? 'Obtendo sua localização...'
            : gpsError
            ? gpsError
            : distance == null
            ? 'Não foi possível calcular a distância.'
            : withinRadius
            ? `Você está a ${formatDistance(distance)} do ecoponto. Check-in liberado.`
            : `Você está a ${formatDistance(distance)}. Aproxime-se a até ${CHECKIN_RADIUS_METERS} m para fazer o check-in.`}
        </Text>
        {VALIDATE_GPS && !fetchingGps && (
          <PrimaryButton title="Atualizar localização" variant="outline" onPress={refresh} style={styles.gpsButton} />
        )}
      </View>

      <Text style={styles.label}>1. Material descartado</Text>
      <FilterChips options={ecopoint.materials || []} selected={material} onSelect={setMaterial} />

      <FormInput
        label="2. Quantidade (kg)"
        value={quantity}
        onChangeText={setQuantity}
        keyboardType="decimal-pad"
        placeholder="Ex.: 2,5"
        error={quantity && !quantityValid ? 'Informe um valor entre 0,1 e 1000.' : null}
      />

      <Text style={styles.label}>3. Foto do descarte</Text>
      <View style={styles.photoBox}>
        {photo ? (
          <Image source={photoSource(photo.base64)} style={styles.photo} />
        ) : (
          <Text style={styles.photoPlaceholder}>Nenhuma foto ainda</Text>
        )}
      </View>
      <PrimaryButton title={photo ? 'Tirar outra foto' : 'Tirar foto do produto'} variant="outline" onPress={takePhoto} />
      {ALLOW_GALLERY && (
        <PrimaryButton title="(Dev) Escolher da galeria" variant="outline" onPress={pickFromGallery} style={styles.devButton} />
      )}

      <PrimaryButton
        title={`Confirmar descarte (+${XP_PER_CHECKIN} XP)`}
        onPress={confirm}
        disabled={!ready}
        loading={sending}
        style={styles.confirm}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { ...layout.content, padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: colors.surface, borderRadius: 10, padding: 16, marginBottom: 12 },
  ecoName: { fontSize: 16, fontWeight: 'bold', color: colors.text },
  ecoAddress: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  gps: { borderRadius: 10, padding: 12, marginBottom: 16, borderWidth: 1 },
  gpsOk: { backgroundColor: colors.tagBackground, borderColor: colors.accentLight },
  gpsError: { backgroundColor: colors.dangerBackground, borderColor: colors.danger },
  gpsText: { fontSize: 13, color: colors.textBody },
  gpsButton: { minHeight: 36, paddingVertical: 6, marginTop: 8 },
  label: { fontSize: 14, fontWeight: 'bold', color: colors.primaryDark, marginBottom: 8 },
  photoBox: {
    aspectRatio: 4 / 3,
    borderRadius: 10,
    backgroundColor: colors.chip,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 10,
  },
  photo: { width: '100%', height: '100%' },
  photoPlaceholder: { color: colors.textMuted, fontSize: 13 },
  devButton: { marginTop: 8 },
  hint: { color: colors.textMuted },
  confirm: { marginTop: 18 },
});
