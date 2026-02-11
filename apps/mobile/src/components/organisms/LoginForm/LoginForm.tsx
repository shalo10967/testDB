import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Button } from '../../atoms/Button';
import { Text } from '../../atoms/Text';
import { FormField } from '../../molecules/FormField';
import { validateEmail } from '@/lib/validation';

type LoginFormProps = {
  onSubmit: (email: string, password: string) => Promise<void>;
  onGoToRegister: () => void;
};

export function LoginForm({ onSubmit, onGoToRegister }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }
    if (!password.trim()) {
      setError('La contraseña es obligatoria');
      return;
    }
    setLoading(true);
    try {
      await onSubmit(email, password);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text variant="title" style={styles.title}>
        Iniciar sesión
      </Text>
      <FormField
        placeholder="Correo"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        editable={!loading}
      />
      <FormField
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="password"
        editable={!loading}
      />
      {error ? <Text variant="error" style={styles.error}>{error}</Text> : null}
      <Button title={loading ? '' : 'Entrar'} onPress={handleSubmit} disabled={loading} />
      {loading ? <ActivityIndicator style={styles.loader} color="#2f95dc" /> : null}
      <Button
        title="¿No tienes cuenta? Regístrate"
        onPress={onGoToRegister}
        variant="secondary"
        style={styles.linkButton}
        disabled={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, maxWidth: 400, width: '100%' },
  title: { marginBottom: 24, textAlign: 'center' },
  error: { marginBottom: 12 },
  loader: { marginTop: 12 },
  linkButton: { marginTop: 16 },
});
