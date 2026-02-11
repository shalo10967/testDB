import { Platform } from 'react-native';

// Android emulator: 10.0.2.2 = host. iOS / dispositivo físico: IP de tu Mac (cambia si tu red lo asigna otra).
const API_BASE =
  Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://192.168.0.130:8080';

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string } = {}
): Promise<T> {
  const { token, ...rest } = options;
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(rest.headers as Record<string, string>),
  };
  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, { ...rest, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = (data as { message?: string }).message ?? (data as Record<string, unknown>).password ?? (data as Record<string, unknown>).email ?? 'Error de conexión';
    throw new Error(Array.isArray(message) ? message[0] : String(message));
  }
  return data as T;
}

export type ResourceDto = {
  id: string;
  name: string;
  type: string;
  enabled: boolean;
  available: boolean;
};

export type ReservationDto = {
  id: string;
  resourceId: string;
  resourceName: string;
  userId: string;
  startAt: string;
  endAt: string;
  status: string;
};

export type TimeSlotDto = { start: string; end: string };

export const api = {
  login: (email: string, password: string) =>
    apiFetch<{ token: string; userId: string; email: string; name: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (email: string, password: string, name: string, dateOfBirth: string) =>
    apiFetch<{ token: string; userId: string; email: string; name: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, dateOfBirth }),
    }),

  me: (token: string) =>
    apiFetch<{ userId: string; email: string; name: string; dateOfBirth?: string }>('/api/me', { token }),

  getResources: (token: string, search?: string) => {
    const q = search ? `?search=${encodeURIComponent(search)}` : '';
    return apiFetch<ResourceDto[]>(`/api/resources${q}`, { token });
  },

  getResource: (token: string, id: string) =>
    apiFetch<ResourceDto>(`/api/resources/${id}`, { token }),

  getMyReservations: (token: string) =>
    apiFetch<ReservationDto[]>('/api/reservations', { token }),

  getResourceReservations: (token: string, resourceId: string) =>
    apiFetch<ReservationDto[]>(`/api/resources/${resourceId}/reservations`, { token }),

  getAvailableSlots: (token: string, resourceId: string, from: string, to: string) =>
    apiFetch<TimeSlotDto[]>(
      `/api/resources/${resourceId}/available-slots?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
      { token }
    ),

  createReservation: (
    token: string,
    resourceId: string,
    startAt: string,
    endAt: string
  ) =>
    apiFetch<ReservationDto>('/api/reservations', {
      method: 'POST',
      token,
      body: JSON.stringify({ resourceId, startAt, endAt }),
    }),

  cancelReservation: (token: string, id: string) =>
    apiFetch<{ message: string }>(`/api/reservations/${id}/cancel`, {
      method: 'PATCH',
      token,
    }),
};
