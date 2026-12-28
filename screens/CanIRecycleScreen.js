import React, { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';
import { layout } from '../constants/layout';
import { analyzeWaste } from '../services/geminiService';
import { photoSource, preparePhoto } from '../utils/image';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';

export default function CanIRecycleScreen({ navigation }) {
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState(null);

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permissão necessária', 'Precisamos da câmera para fotografar o item.');
      return;
    }
    try {
      const r = await ImagePicker.launchCameraAsync({ quality: 0.7 });
      if (!r.canceled) setPhoto(await preparePhoto(r.assets[0].uri));
    } catch (e) {
      Alert.alert('Câmera indisponível', 'Não foi possível abrir a câmera neste dispositivo.');
    }
  };

  const ask = async () => {
    setLoading(true);
    setAnswer(null);
    try {
      setAnswer(await analyzeWaste({ text, photoBase64: photo?.base64 }));
    } catch (e) {
      Alert.alert('Não foi possível consultar a IA', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Posso reciclar?</Text>
        <Text style={styles.subtitle}>Descreva um item ou fotografe-o e a IA diz como descartar.</Text>

        <FormInput
          value={text}
          onChangeText={setText}
          placeholder="Descreva o item (ex.: pote de iogurte)"
          multiline
          style={styles.textarea}
        />

        {photo ? <Image source={photoSource(photo.base64)} style={styles.photo} /> : null}
        <PrimaryButton title={photo ? 'Tirar outra foto' : 'Ou tirar foto do item'} variant="outline" onPress={takePhoto} />
        <PrimaryButton
          title="Perguntar à IA"
          onPress={ask}
          loading={loading}
          disabled={!text.trim() && !photo}
          style={styles.ask}
        />
        {loading && <Text style={styles.waiting}>Consultando a IA, aguarde...</Text>}

        {answer && (
          <View style={styles.answer}>
            <View style={styles.answerHeader}>
              <Text style={styles.answerTitle}>{answer.item}</Text>
              <View style={[styles.pill, answer.recyclable ? styles.pillYes : styles.pillNo]}>
                <Ionicons
                  name={answer.recyclable ? 'checkmark-circle' : 'close-circle'}
                  size={14}
                  color={answer.recyclable ? colors.tagText : colors.danger}
                />
                <Text style={[styles.pillText, { color: answer.recyclable ? colors.tagText : colors.danger }]}>
                  {answer.recyclable ? 'Reciclável' : 'Não reciclável'}
                </Text>
              </View>
            </View>
            <Text style={styles.label}>Material</Text>
            <Text style={styles.value}>{answer.material}</Text>
            <Text style={styles.label}>Como preparar</Text>
            <Text style={styles.value}>{answer.howToPrepare}</Text>
            <Text style={styles.label}>Onde descartar</Text>
            <Text style={styles.value}>{answer.whereToDispose}</Text>
            {answer.ecopointTypes.length > 0 && (
              <PrimaryButton
                title={`Ver ecopontos que aceitam (${answer.ecopointTypes[0]})`}
                variant="outline"
                style={styles.viewButton}
                onPress={() =>
                  navigation.navigate('Ecopoints', { initialFilter: answer.ecopointTypes[0] })
                }
              />
            )}
            <Text style={styles.warning}>Resposta gerada por IA: confirme com o ecoponto em caso de dúvida.</Text>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { ...layout.content, padding: 16 },
  title: { fontSize: 20, fontWeight: 'bold', color: colors.primaryDark },
  subtitle: { fontSize: 13, color: colors.textMuted, marginBottom: 14, marginTop: 2 },
  textarea: { minHeight: 80, textAlignVertical: 'top', paddingTop: 10 },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: 10, marginBottom: 10 },
  ask: { marginTop: 8 },
  waiting: { textAlign: 'center', color: colors.textMuted, fontSize: 12, marginTop: 8 },
  answer: { backgroundColor: colors.surface, borderRadius: 12, padding: 16, marginTop: 16, elevation: 2 },
  answerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 },
  answerTitle: { flex: 1, fontSize: 16, fontWeight: 'bold', color: colors.text },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  pillYes: { backgroundColor: colors.tagBackground },
  pillNo: { backgroundColor: colors.dangerBackground },
  pillText: { fontSize: 12, fontWeight: 'bold' },
  label: { fontSize: 12, color: colors.textMuted, marginTop: 8 },
  value: { fontSize: 14, color: colors.text, marginTop: 2, lineHeight: 20 },
  viewButton: { marginTop: 14 },
  warning: { fontSize: 11, color: colors.textMuted, marginTop: 12, textAlign: 'center' },
});
