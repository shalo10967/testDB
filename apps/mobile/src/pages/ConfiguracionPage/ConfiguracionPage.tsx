import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/atoms/Button';
import { Text } from '@/components/atoms/Text';
import { useAuth } from '@/context/AuthContext';

type ConfiguracionPageProps = {
  onLogout: () => void;
};

export function ConfiguracionPage({ onLogout }: ConfiguracionPageProps) {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    onLogout();
  };

  return (
    <View style={styles.container}>
      <Text variant="title">Configuración</Text>
      {user ? (
        <Text variant="body" style={styles.email}>
          {user.email}
        </Text>
      ) : null}
      <Button title="Cerrar sesión" onPress={handleLogout} style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  email: {
    marginTop: 8,
    color: '#666',
  },
  button: {
    marginTop: 24,
  },
});
