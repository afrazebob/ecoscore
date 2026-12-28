import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';
import { layout } from '../constants/layout';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';
import { authErrorMessage, sendPasswordReset } from '../services/authService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Password recovery: Firebase sends an e-mail with a link to choose a new password.
export default function ResetPasswordScreen({ route, navigation }) {
  const [email, setEmail] = useState(route.params?.email || '');
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const send = async () => {
    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Informe um e-mail válido.');
      return;
    }
    setError(null);
    setSending(true);
    try {
      await sendPasswordReset(email);
      setSent(true);
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setSending(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {sent ? (
          <View style={styles.successBox}>
            <Ionicons name="mail" size={48} color={colors.primary} />
            <Text style={styles.title}>Verifique seu e-mail</Text>
            <Text style={styles.text}>
              Se existir uma conta para {email.trim()}, enviamos um link para você criar uma nova senha.
              Confira também a caixa de spam.
            </Text>
            <PrimaryButton title="Voltar ao login" onPress={() => navigation.navigate('Login')} />
          </View>
        ) : (
          <>
            <Text style={styles.title}>Esqueceu sua senha?</Text>
            <Text style={styles.text}>Informe o e-mail da sua conta e enviaremos um link para redefinir a senha.</Text>
            <FormInput
              label="E-mail"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="seu@email.com"
              error={error}
            />
            <PrimaryButton title="Enviar link de recuperação" onPress={send} loading={sending} />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { ...layout.content, padding: 24 },
  successBox: { alignItems: 'center', gap: 12 },
  title: { fontSize: 20, fontWeight: 'bold', color: colors.primaryDark, marginBottom: 6, textAlign: 'center' },
  text: { fontSize: 14, color: colors.textBody, lineHeight: 20, marginBottom: 16, textAlign: 'center' },
});
