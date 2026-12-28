import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../constants/theme';
import { layout } from '../constants/layout';
import FormInput from '../components/FormInput';
import Logo from '../components/Logo';
import PrimaryButton from '../components/PrimaryButton';
import { signIn, authErrorMessage } from '../services/authService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!EMAIL_REGEX.test(email.trim())) e.email = 'Informe um e-mail válido.';
    if (!password) e.password = 'Informe a senha.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSignIn = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await signIn(email, password);
      // On success the navigator swaps to the main app by itself (see navigation/AppNavigator.js).
    } catch (e) {
      Alert.alert('Não foi possível entrar', authErrorMessage(e));
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Logo size={84} />
        <Text style={styles.subtitle}>Coleta Seletiva em Fortaleza</Text>

        <View style={styles.form}>
          <FormInput
            label="E-mail"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="seu@email.com"
            error={errors.email}
          />
          <FormInput
            label="Senha"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            placeholder="Sua senha"
            error={errors.password}
          />
          <PrimaryButton title="Entrar" onPress={handleSignIn} loading={loading} />
          <TouchableOpacity
            onPress={() => navigation.navigate('ResetPassword', { email })}
            style={styles.link}
            accessibilityRole="link"
          >
            <Text style={styles.linkText}>Esqueci minha senha</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.orText}>Ainda não tem conta?</Text>
        <PrimaryButton title="Criar conta" variant="outline" onPress={() => navigation.navigate('SignUp')} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { ...layout.content, padding: 24, justifyContent: 'center', flexGrow: 1 },
  subtitle: { fontSize: 14, color: colors.textMuted, textAlign: 'center', marginTop: 8, marginBottom: 28 },
  form: { marginBottom: 12 },
  link: { alignItems: 'center', padding: 12 },
  linkText: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  orText: { textAlign: 'center', color: colors.textMuted, marginVertical: 12, fontSize: 13 },
});
