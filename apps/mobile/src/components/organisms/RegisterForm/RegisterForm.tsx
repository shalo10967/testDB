import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Button } from '../../atoms/Button';
import { Text } from '../../atoms/Text';
import { FormField } from '../../molecules/FormField';
import {
  validateDateOfBirth,
  validateEmail,
  validatePassword,
  validatePasswordMatch,
} from '@/lib/validation';

type RegisterFormProps = {
  onSubmit: (email: string, password: string, name: string, dateOfBirth: string) => Promise<void>;
  onGoToLogin: () => void;
};

function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const defaultBirthDate = (() => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 25);
  return d;
})();

export function RegisterForm({ onSubmit, onGoToLogin }: RegisterFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState<Date>(defaultBirthDate);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }
    const pwdErr = validatePassword(password);
    if (pwdErr) {
      setError(pwdErr);
      return;
    }
    const matchErr = validatePasswordMatch(password, confirmPassword);
    if (matchErr) {
      setError(matchErr);
      return;
    }
    if (!name.trim()) {
      setError('El nombre es obligatorio');
      return;
    }
    const dateErr = validateDateOfBirth(dateOfBirth);
    if (dateErr) {
      setError(dateErr);
      return;
    }
    setLoading(true);
    try {
      await onSubmit(email, password, name, toISODate(dateOfBirth));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al registrarse');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <View style={styles.container}>
        <Text variant="title" style={styles.title}>
          Registro
        </Text>
        <Text variant="caption" style={styles.hint}>
          Contraseña: 8 caracteres, mayúscula, minúscula, número y carácter especial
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
          autoComplete="new-password"
          editable={!loading}
        />
        <FormField
          placeholder="Repetir contraseña"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          autoComplete="new-password"
          editable={!loading}
        />
        <FormField
          placeholder="Nombre"
          value={name}
          onChangeText={setName}
          autoComplete="name"
          editable={!loading}
        />
        <Text variant="caption" style={styles.fieldLabel}>Fecha de nacimiento</Text>
        <Button
          title={dateOfBirth.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
          })}
          onPress={() => setShowDatePicker(true)}
          variant="secondary"
          style={styles.dateButton}
          disabled={loading}
        />
        {showDatePicker && (
          <DateTimePicker
            value={dateOfBirth}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            maximumDate={new Date()}
            onChange={(_: unknown, d?: Date) => {
              if (Platform.OS === 'android') setShowDatePicker(false);
              if (d) setDateOfBirth(d);
            }}
          />
        )}
        {Platform.OS === 'ios' && showDatePicker && (
          <Button title="Cerrar" onPress={() => setShowDatePicker(false)} variant="secondary" />
        )}
        {error ? <Text variant="error" style={styles.error}>{error}</Text> : null}
        <Button title={loading ? '' : 'Registrarme'} onPress={handleSubmit} disabled={loading} />
        {loading ? <ActivityIndicator style={styles.loader} color="#2f95dc" /> : null}
        <Button
          title="¿Ya tienes cuenta? Iniciar sesión"
          onPress={onGoToLogin}
          variant="secondary"
          style={styles.linkButton}
          disabled={loading}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, padding: 24 },
  container: { maxWidth: 400, width: '100%', alignSelf: 'center' },
  title: { marginBottom: 8, textAlign: 'center' },
  hint: { marginBottom: 16, textAlign: 'center' },
  fieldLabel: { marginBottom: 4, marginTop: 8 },
  dateButton: { marginBottom: 8 },
  error: { marginBottom: 12 },
  loader: { marginTop: 12 },
  linkButton: { marginTop: 16 },
});
