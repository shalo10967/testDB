import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Text } from '@/components/atoms/Text';
import { Button } from '@/components/atoms/Button';
import { Toast } from '@/components/atoms/Toast';
import { useAuth } from '@/context/AuthContext';
import { api, type ResourceDto, type ReservationDto, type TimeSlotDto } from '@/lib/api';

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatSlotTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}

function dayStart(date: Date): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return d.toISOString();
}

function dayEnd(date: Date): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59);
  return d.toISOString();
}

export function HomePage() {
  const { user, token } = useAuth();
  const name = user?.name ?? 'Usuario';
  const userId = user?.userId;

  const [resources, setResources] = useState<ResourceDto[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedResource, setSelectedResource] = useState<ResourceDto | null>(null);
  const [reservations, setReservations] = useState<ReservationDto[]>([]);
  const [reservationsLoading, setReservationsLoading] = useState(false);
  const [reserveOpen, setReserveOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [startTime, setStartTime] = useState<Date>(() => {
    const d = new Date();
    d.setSeconds(0, 0);
    return d;
  });
  const [endTime, setEndTime] = useState<Date>(() => {
    const d = new Date();
    d.setHours(d.getHours() + 1);
    d.setSeconds(0, 0);
    return d;
  });
  const [slots, setSlots] = useState<TimeSlotDto[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reserveError, setReserveError] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [cancelLoading, setCancelLoading] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const fetchResources = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const list = await api.getResources(token, search || undefined);
      setResources(list);
    } catch {
      showToast('Error al cargar recursos', 'error');
    } finally {
      setLoading(false);
    }
  }, [token, search, showToast]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  const fetchReservations = useCallback(async () => {
    if (!token || !selectedResource) return;
    setReservationsLoading(true);
    try {
      const list = await api.getResourceReservations(token, selectedResource.id);
      setReservations(list);
    } catch {
      showToast('Error al cargar historial', 'error');
    } finally {
      setReservationsLoading(false);
    }
  }, [token, selectedResource, showToast]);

  useEffect(() => {
    if (selectedResource) {
      fetchReservations();
    } else {
      setReservations([]);
    }
  }, [selectedResource, fetchReservations]);

  const openReserve = useCallback(() => {
    setReserveOpen(true);
    const t = new Date();
    setSelectedDate(t);
    setStartTime(new Date(t.getFullYear(), t.getMonth(), t.getDate(), t.getHours(), t.getMinutes(), 0));
    setEndTime(new Date(t.getFullYear(), t.getMonth(), t.getDate(), t.getHours() + 1, t.getMinutes(), 0));
    setReserveError('');
    setShowDatePicker(false);
    setShowStartTimePicker(false);
    setShowEndTimePicker(false);
  }, []);

  const fetchSlotsForDay = useCallback(async () => {
    if (!token || !selectedResource) return;
    setSlotsLoading(true);
    try {
      const from = dayStart(selectedDate);
      const to = dayEnd(selectedDate);
      const list = await api.getAvailableSlots(token, selectedResource.id, from, to);
      setSlots(list);
    } catch {
      showToast('Error al cargar franjas', 'error');
    } finally {
      setSlotsLoading(false);
    }
  }, [token, selectedResource, selectedDate, showToast]);

  useEffect(() => {
    if (reserveOpen && selectedResource && token) {
      fetchSlotsForDay();
    } else {
      setSlots([]);
    }
  }, [reserveOpen, selectedResource, selectedDate, token, fetchSlotsForDay]);

  function buildISO(date: Date, time: Date): string {
    return new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      time.getHours(),
      time.getMinutes(),
      0
    ).toISOString();
  }

  const confirmReservation = useCallback(async () => {
    if (!token || !selectedResource) return;
    setReserveError('');
    const startAt = buildISO(selectedDate, startTime);
    const endAt = buildISO(selectedDate, endTime);
    if (new Date(startAt) >= new Date(endAt)) {
      setReserveError('La hora de fin debe ser posterior a la de inicio.');
      return;
    }
    setSubmitting(true);
    try {
      await api.createReservation(token, selectedResource.id, startAt, endAt);
      showToast('Reservado con éxito', 'success');
      setReserveOpen(false);
      fetchReservations();
      setSelectedResource({ ...selectedResource });
    } catch (e) {
      setReserveError(e instanceof Error ? e.message : 'Error al reservar');
    } finally {
      setSubmitting(false);
    }
  }, [token, selectedResource, selectedDate, startTime, endTime, fetchReservations, showToast]);

  const cancelReservation = useCallback(
    async (reservationId: string) => {
      if (!token) return;
      setCancelLoading(reservationId);
      try {
        await api.cancelReservation(token, reservationId);
        showToast('Reserva cancelada con éxito', 'success');
        fetchReservations();
      } catch (e) {
        showToast(e instanceof Error ? e.message : 'Error al cancelar', 'error');
      } finally {
        setCancelLoading(null);
      }
    },
    [token, fetchReservations, showToast]
  );

  const closeDetail = useCallback(() => {
    setSelectedResource(null);
    setReserveOpen(false);
  }, []);

  const typeLabel: Record<string, string> = {
    SALA: 'Sala',
    COMPUTADOR: 'Computador',
    VEHICULO: 'Vehículo',
  };

  return (
    <View style={styles.container}>
      <Text variant="title" style={styles.title}>
        Inicio
      </Text>
      <Text variant="body" style={styles.greeting}>
        Hola, {name}
      </Text>

      <TextInput
        style={styles.search}
        placeholder="Buscar por recurso..."
        value={search}
        onChangeText={setSearch}
        placeholderTextColor="#888"
      />

      {loading && resources.length === 0 ? (
        <ActivityIndicator style={styles.loader} color="#2f95dc" />
      ) : (
        <FlatList
          data={resources}
          keyExtractor={(r) => r.id}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={fetchResources}
              colors={['#2f95dc']}
              tintColor="#2f95dc"
            />
          }
          renderItem={({ item }) => (
            <Pressable
              style={styles.card}
              onPress={() => setSelectedResource(item)}
            >
              <View style={styles.cardRow}>
                <Text variant="body" style={styles.cardName}>
                  {item.name}
                </Text>
                <View
                  style={[
                    styles.badge,
                    item.available ? styles.badgeAvailable : styles.badgeOccupied,
                  ]}
                >
                  <Text variant="caption" style={styles.badgeText}>
                    {item.available ? 'Disponible' : 'Ocupado'}
                  </Text>
                </View>
              </View>
              <Text variant="caption" style={styles.cardType}>
                {typeLabel[item.type] ?? item.type}
              </Text>
            </Pressable>
          )}
        />
      )}

      {/* Detail modal: history + reservar */}
      <Modal
        visible={!!selectedResource}
        animationType="slide"
        transparent
        onRequestClose={closeDetail}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text variant="title">
                {selectedResource?.name} ({typeLabel[selectedResource?.type ?? ''] ?? selectedResource?.type})
              </Text>
              <Button title="Cerrar" onPress={closeDetail} variant="secondary" />
            </View>
            <Button
              title="Reservar"
              onPress={openReserve}
              style={styles.reserveBtn}
            />
            <Text variant="body" style={styles.historyTitle}>
              Historial de reservas
            </Text>
            {reservationsLoading ? (
              <ActivityIndicator color="#2f95dc" />
            ) : (
              <ScrollView style={styles.historyList}>
                {reservations.map((r) => (
                  <View key={r.id} style={styles.historyItem}>
                    <Text variant="caption">
                      {formatDateTime(r.startAt)} – {formatDateTime(r.endAt)}
                    </Text>
                    <Text variant="caption" style={styles.historyStatus}>
                      {r.status === 'ACTIVE' ? 'Activa' : 'Cancelada'}
                    </Text>
                    {r.status === 'ACTIVE' && userId && r.userId === userId && (
                      <Button
                        title={cancelLoading === r.id ? '...' : 'Cancelar'}
                        onPress={() => cancelReservation(r.id)}
                        variant="secondary"
                        disabled={!!cancelLoading}
                        style={styles.cancelBtn}
                      />
                    )}
                  </View>
                ))}
                {reservations.length === 0 && (
                  <Text variant="caption" style={styles.noHistory}>
                    Sin reservas
                  </Text>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Reserve modal: calendar + franjas por día + hora inicio/fin */}
      <Modal
        visible={reserveOpen && !!selectedResource}
        animationType="slide"
        transparent
        onRequestClose={() => setReserveOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text variant="title" style={styles.reserveTitle}>
              Reservar: {selectedResource?.name}
            </Text>

            <Text variant="caption" style={styles.inputLabel}>Día</Text>
            <Button
              title={selectedDate.toLocaleDateString('es-ES', {
                weekday: 'short',
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}
              onPress={() => setShowDatePicker(true)}
              variant="secondary"
              style={styles.pickerBtn}
            />
            {showDatePicker && (
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                minimumDate={new Date()}
                onChange={(_: unknown, d?: Date) => {
                  if (Platform.OS === 'android') setShowDatePicker(false);
                  if (d) setSelectedDate(d);
                }}
              />
            )}
            {Platform.OS === 'ios' && showDatePicker && (
              <Button title="Cerrar calendario" onPress={() => setShowDatePicker(false)} variant="secondary" />
            )}

            <Text variant="body" style={styles.slotsIntro}>
              Franjas disponibles el {selectedDate.toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}
            </Text>
            {slotsLoading ? (
              <ActivityIndicator color="#2f95dc" style={styles.slotsLoader} />
            ) : (
              <ScrollView style={styles.slotsList} nestedScrollEnabled>
                {slots.map((slot) => (
                  <View key={`${slot.start}-${slot.end}`} style={styles.slotItem}>
                    <Text variant="body">
                      {formatSlotTime(slot.start)} – {formatSlotTime(slot.end)}
                    </Text>
                  </View>
                ))}
                {slots.length === 0 && (
                  <Text variant="caption">No hay franjas libres ese día.</Text>
                )}
              </ScrollView>
            )}

            <Text variant="caption" style={styles.inputLabel}>Hora inicio</Text>
            <Button
              title={startTime.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
              onPress={() => setShowStartTimePicker(true)}
              variant="secondary"
              style={styles.pickerBtn}
            />
            {showStartTimePicker && (
              <DateTimePicker
                value={startTime}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(_: unknown, d?: Date) => {
                  if (Platform.OS === 'android') setShowStartTimePicker(false);
                  if (d) setStartTime(d);
                }}
              />
            )}
            {Platform.OS === 'ios' && showStartTimePicker && (
              <Button title="Cerrar" onPress={() => setShowStartTimePicker(false)} variant="secondary" />
            )}

            <Text variant="caption" style={styles.inputLabel}>Hora fin</Text>
            <Button
              title={endTime.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
              onPress={() => setShowEndTimePicker(true)}
              variant="secondary"
              style={styles.pickerBtn}
            />
            {showEndTimePicker && (
              <DateTimePicker
                value={endTime}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(_: unknown, d?: Date) => {
                  if (Platform.OS === 'android') setShowEndTimePicker(false);
                  if (d) setEndTime(d);
                }}
              />
            )}
            {Platform.OS === 'ios' && showEndTimePicker && (
              <Button title="Cerrar" onPress={() => setShowEndTimePicker(false)} variant="secondary" />
            )}

            {reserveError ? (
              <Text variant="error" style={styles.customError}>{reserveError}</Text>
            ) : null}
            <View style={styles.reserveModalActions}>
              <Button title="Cerrar" onPress={() => setReserveOpen(false)} variant="secondary" />
              <Button
                title={submitting ? '...' : 'Reservar'}
                onPress={confirmReservation}
                disabled={submitting}
              />
            </View>
          </View>
        </View>
      </Modal>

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
  title: { marginBottom: 4 },
  greeting: { marginBottom: 16 },
  search: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
    color: '#000',
  },
  list: { flex: 1 },
  listContent: { paddingBottom: 24 },
  loader: { marginTop: 24 },
  card: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 14,
    marginBottom: 10,
  },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardName: { fontWeight: '600' },
  cardType: { marginTop: 4, color: '#666' },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  badgeAvailable: { backgroundColor: '#c8e6c9' },
  badgeOccupied: { backgroundColor: '#ffcdd2' },
  badgeText: { color: '#000', fontSize: 12 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  reserveBtn: { marginBottom: 16 },
  historyTitle: { marginBottom: 8, fontWeight: '600' },
  historyList: { maxHeight: 200 },
  historyItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingVertical: 10,
  },
  historyStatus: { color: '#666', marginTop: 2 },
  cancelBtn: { marginTop: 6 },
  noHistory: { color: '#666', fontStyle: 'italic' },
  reserveTitle: { marginBottom: 16 },
  dateRow: { flexDirection: 'row', gap: 12, marginVertical: 12 },
  dateLabel: { marginBottom: 12 },
  slotsLoader: { marginTop: 8 },
  slotsIntro: { marginBottom: 8 },
  slotsList: { maxHeight: 220, marginBottom: 12 },
  slotItem: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 8,
  },
  slotItemSelected: { borderColor: '#2f95dc', backgroundColor: '#e3f2fd' },
  slotActions: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  confirmRow: { flexDirection: 'row', gap: 12, marginVertical: 12 },
  reserveModalActions: { flexDirection: 'row', gap: 12, marginTop: 16 },
  pickerBtn: { marginBottom: 8 },
  inputLabel: { marginBottom: 4, marginTop: 8 },
  reserveIntro: { marginBottom: 12 },
  reserveOptionBtn: { marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    fontSize: 16,
    color: '#000',
  },
  customError: { marginVertical: 8 },
  customActions: { flexDirection: 'row', gap: 12, marginTop: 16 },
  dateActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
});
