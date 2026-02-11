import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { api, type ReservationDto } from '@/lib/api';
import { Button } from '@/components/atoms/Button';
import { Text } from '@/components/atoms/Text';
import { Toast } from '@/components/atoms/Toast';

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ReservasPage() {
  const { token } = useAuth();
  const [list, setList] = useState<ReservationDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelLoading, setCancelLoading] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const fetchReservations = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await api.getMyReservations(token);
      setList(data);
    } catch {
      showToast('Error al cargar reservas', 'error');
    } finally {
      setLoading(false);
    }
  }, [token, showToast]);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  const cancelReservation = useCallback(
    async (reservationId: string) => {
      if (!token) return;
      setCancelLoading(reservationId);
      try {
        await api.cancelReservation(token, reservationId);
        showToast('Reserva cancelada', 'success');
        setList((prev) =>
          prev.map((r) =>
            r.id === reservationId ? { ...r, status: 'CANCELLED' } : r
          )
        );
      } catch (e) {
        showToast(e instanceof Error ? e.message : 'Error al cancelar', 'error');
      } finally {
        setCancelLoading(null);
      }
    },
    [token, showToast]
  );

  const renderItem = useCallback(
    ({ item }: { item: ReservationDto }) => (
      <View style={styles.card}>
        <Text variant="body" style={styles.resourceName}>
          {item.resourceName}
        </Text>
        <Text variant="caption" style={styles.range}>
          {formatDateTime(item.startAt)} – {formatDateTime(item.endAt)}
        </Text>
        <View style={styles.row}>
          <Text
            variant="caption"
            style={[
              styles.status,
              item.status === 'ACTIVE' ? styles.statusActive : styles.statusCancelled,
            ]}
          >
            {item.status === 'ACTIVE' ? 'Activa' : 'Cancelada'}
          </Text>
          {item.status === 'ACTIVE' && (
            <Button
              title={cancelLoading === item.id ? '...' : 'Cancelar'}
              onPress={() => cancelReservation(item.id)}
              variant="secondary"
              disabled={!!cancelLoading}
              style={styles.cancelBtn}
            />
          )}
        </View>
      </View>
    ),
    [cancelReservation, cancelLoading]
  );

  return (
    <View style={styles.container}>
      <Text variant="title" style={styles.title}>
        Mis reservas
      </Text>
      {loading && list.length === 0 ? (
        <ActivityIndicator color="#2f95dc" style={styles.loader} />
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text variant="body" style={styles.empty}>
              No tienes reservas.
            </Text>
          }
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={fetchReservations}
              colors={['#2f95dc']}
              tintColor="#2f95dc"
            />
          }
        />
      )}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onHide={() => setToast(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 16 },
  title: { marginBottom: 16 },
  loader: { marginTop: 24 },
  listContent: { paddingBottom: 24 },
  card: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 14,
    marginBottom: 10,
  },
  resourceName: { fontWeight: '600' },
  range: { marginTop: 4, color: '#444' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  status: { fontSize: 12 },
  statusActive: { color: '#2e7d32' },
  statusCancelled: { color: '#666' },
  cancelBtn: { minWidth: 90 },
  empty: { color: '#666', marginTop: 24, textAlign: 'center' },
});
