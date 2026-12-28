import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../constants/theme';
import { layout } from '../constants/layout';
import { PROFILE_TYPES } from '../constants/config';
import { useAuth } from '../context/AuthContext';
import { updateUserProfile, deleteAccount, authErrorMessage, logout } from '../services/authService';
import FilterChips from '../components/FilterChips';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';

export default function ProfileScreen() {
  const { user, profile } = useAuth();
  const [name, setName] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [type, setType] = useState(PROFILE_TYPES[0]);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [password, setPassword] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name || '');
      setNeighborhood(profile.neighborhood || '');
      setType(profile.profile || PROFILE_TYPES[0]);
    }
  }, [profile]);

  const save = async () => {
    if (name.trim().length < 3) return Alert.alert('Atenção', 'Informe seu nome completo.');
    if (!neighborhood.trim()) return Alert.alert('Atenção', 'Informe seu bairro.');
    setSaving(true);
    try {
      await updateUserProfile(user.uid, { name, neighborhood, profile: type });
      Alert.alert('Pronto', 'Dados atualizados.');
    } catch (e) {
      Alert.alert('Erro', authErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!password) return Alert.alert('Atenção', 'Digite sua senha para confirmar.');
    setDeleting(true);
    try {
      await deleteAccount(password);
      // After deleting, the app returns to the login screen by itself.
    } catch (e) {
      Alert.alert('Não foi possível excluir', authErrorMessage(e));
      setDeleting(false);
    }
  };

  const initial = (name || user.email || '?').trim().charAt(0).toUpperCase();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initial}</Text>
      </View>
      
      <Text style={styles.email}>{user.email}</Text>

      <FormInput label="Nome completo" value={name} onChangeText={setName} />
      <FormInput label="Bairro" value={neighborhood} onChangeText={setNeighborhood} />
      <Text style={styles.label}>Perfil</Text>
      <FilterChips options={PROFILE_TYPES} selected={type} onSelect={setType} />

      <PrimaryButton title="Salvar alterações" onPress={save} loading={saving} />
      <PrimaryButton title="Sair" variant="outline" onPress={() => logout()} style={styles.spacing} />

      {!confirming ? (
        <TouchableOpacity onPress={() => setConfirming(true)} style={styles.link}>
          <Text style={styles.linkText}>Excluir minha conta</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.dangerBox}>
          <Text style={styles.dangerText}>
            Isso apaga sua conta, seus descartes, cupons e ecopontos indicados. Não dá para desfazer.
            Digite sua senha para confirmar.
          </Text>
          <FormInput value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" placeholder="Sua senha" />
          <PrimaryButton title="Excluir definitivamente" variant="danger" onPress={confirmDelete} loading={deleting} />
          <PrimaryButton title="Cancelar" variant="outline" onPress={() => { setConfirming(false); setPassword(''); }} style={styles.spacing} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { ...layout.content, padding: 16 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  avatarText: { color: '#ffffff', fontSize: 30, fontWeight: 'bold' },
  email: { textAlign: 'center', color: colors.textMuted, marginTop: 8, marginBottom: 16, fontSize: 13 },
  label: { fontSize: 13, fontWeight: '600', color: colors.textBody, marginBottom: 6 },
  spacing: { marginTop: 8 },
  link: { alignItems: 'center', padding: 16 },
  linkText: { color: colors.danger, fontWeight: '600', fontSize: 13, textDecorationLine: 'underline' },
  dangerBox: {
    marginTop: 16,
    backgroundColor: colors.dangerBackground,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: 10,
    padding: 14,
  },
  dangerText: { fontSize: 12, color: colors.textBody, marginBottom: 10, lineHeight: 17 },
});
