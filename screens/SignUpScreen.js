import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';
import { layout } from '../constants/layout';
import { PROFILE_TYPES } from '../constants/config';
import FormInput from '../components/FormInput';
import FilterChips from '../components/FilterChips';
import PrimaryButton from '../components/PrimaryButton';
import { registerUser, authErrorMessage } from '../services/authService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignUpScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [profile, setProfile] = useState(PROFILE_TYPES[0]);
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (name.trim().length < 3) e.name = 'Informe seu nome completo.';
    if (!EMAIL_REGEX.test(email.trim())) e.email = 'Informe um e-mail válido.';
    if (password.length < 8) e.password = 'A senha deve ter no mínimo 8 caracteres.';
    if (confirmPassword !== password) e.confirmPassword = 'As senhas não conferem.';
    if (!neighborhood.trim()) e.neighborhood = 'Informe seu bairro.';
    if (!accepted) e.accepted = 'É preciso aceitar os termos para continuar.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSignUp = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await registerUser({ name, email, password, neighborhood, profile });
      // After the account is created the app signs in automatically (see navigation/AppNavigator.js).
    } catch (e) {
      Alert.alert('Não foi possível cadastrar', authErrorMessage(e));
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <FormInput label="Nome completo" value={name} onChangeText={setName} error={errors.name} />
        <FormInput
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          error={errors.email}
        />
        <FormInput label="Senha (mín. 8 caracteres)" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" error={errors.password} />
        <FormInput label="Confirmar senha" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry autoCapitalize="none" error={errors.confirmPassword} />
        <FormInput label="Bairro" value={neighborhood} onChangeText={setNeighborhood} error={errors.neighborhood} />

        <Text style={styles.label}>Perfil</Text>
        <FilterChips options={PROFILE_TYPES} selected={profile} onSelect={setProfile} />

        <TouchableOpacity style={styles.terms} onPress={() => setAccepted(!accepted)} activeOpacity={0.7}>
          <Ionicons name={accepted ? 'checkbox' : 'square-outline'} size={24} color={colors.primary} />
          <Text style={styles.termsText}>
            Aceito os termos de uso e a política de privacidade (LGPD): o app usa minha localização e
            câmera apenas para validar descartes.
          </Text>
        </TouchableOpacity>
        {errors.accepted ? <Text style={styles.error}>{errors.accepted}</Text> : null}

        <View style={{ marginTop: 16 }}>
          <PrimaryButton title="Cadastrar" onPress={handleSignUp} loading={loading} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { ...layout.content, padding: 20 },
  label: { fontSize: 13, fontWeight: '600', color: colors.textBody, marginBottom: 6 },
  terms: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginTop: 4 },
  termsText: { flex: 1, fontSize: 12, color: colors.textBody, lineHeight: 17 },
  error: { color: colors.danger, fontSize: 12, marginTop: 4 },
});
