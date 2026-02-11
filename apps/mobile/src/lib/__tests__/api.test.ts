/**
 * Tests for API: login, register, createReservation.
 * fetch is mocked; no real network calls.
 */
jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));

const mockFetch = jest.fn();
global.fetch = mockFetch;

import { api } from '../api';

beforeEach(() => {
  mockFetch.mockReset();
});

describe('api', () => {
  describe('login', () => {
    it('sends POST to /api/auth/login with email and password', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ token: 'jwt', userId: 'u1', email: 'a@b.co', name: 'User' }),
      });

      await api.login('a@b.co', 'Password1!');

      expect(mockFetch).toHaveBeenCalledTimes(1);
      const [url, options] = mockFetch.mock.calls[0];
      expect(url).toContain('/api/auth/login');
      expect(options?.method).toBe('POST');
      expect(options?.headers?.['Content-Type']).toBe('application/json');
      const body = JSON.parse(options?.body ?? '{}');
      expect(body.email).toBe('a@b.co');
      expect(body.password).toBe('Password1!');
    });

    it('returns token and user on success', async () => {
      const response = { token: 'jwt123', userId: 'u1', email: 'a@b.co', name: 'User' };
      mockFetch.mockResolvedValueOnce({ ok: true, json: async () => response });

      const result = await api.login('a@b.co', 'pass');

      expect(result).toEqual(response);
    });

    it('throws on error response', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Credenciales inválidas' }),
      });

      await expect(api.login('a@b.co', 'wrong')).rejects.toThrow();
    });
  });

  describe('register', () => {
    it('sends POST to /api/auth/register with email, password, name, dateOfBirth', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ token: 'jwt', userId: 'u1', email: 'a@b.co', name: 'User' }),
      });

      await api.register('a@b.co', 'Password1!', 'User', '1990-05-20');

      expect(mockFetch).toHaveBeenCalledTimes(1);
      const [, options] = mockFetch.mock.calls[0];
      const body = JSON.parse(options?.body ?? '{}');
      expect(body.email).toBe('a@b.co');
      expect(body.password).toBe('Password1!');
      expect(body.name).toBe('User');
      expect(body.dateOfBirth).toBe('1990-05-20');
    });

    it('returns token and user on success', async () => {
      const response = { token: 'jwt', userId: 'u2', email: 'b@b.co', name: 'New User' };
      mockFetch.mockResolvedValueOnce({ ok: true, json: async () => response });

      const result = await api.register('b@b.co', 'Pass1!', 'New User', '1995-01-01');

      expect(result).toEqual(response);
    });
  });

  describe('createReservation', () => {
    it('sends POST to /api/reservations with resourceId, startAt, endAt and token', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          id: 'r1',
          resourceId: 'res1',
          resourceName: 'Sala A',
          userId: 'u1',
          startAt: '2025-02-15T10:00:00Z',
          endAt: '2025-02-15T11:00:00Z',
          status: 'ACTIVE',
        }),
      });

      await api.createReservation(
        'token123',
        'res1',
        '2025-02-15T10:00:00Z',
        '2025-02-15T11:00:00Z'
      );

      expect(mockFetch).toHaveBeenCalledTimes(1);
      const [url, options] = mockFetch.mock.calls[0];
      expect(url).toContain('/api/reservations');
      expect(options?.method).toBe('POST');
      expect((options?.headers as Record<string, string>)?.Authorization).toBe('Bearer token123');
      const body = JSON.parse(options?.body ?? '{}');
      expect(body.resourceId).toBe('res1');
      expect(body.startAt).toBe('2025-02-15T10:00:00Z');
      expect(body.endAt).toBe('2025-02-15T11:00:00Z');
    });

    it('returns created reservation on success', async () => {
      const reservation = {
        id: 'r1',
        resourceId: 'res1',
        resourceName: 'Sala A',
        userId: 'u1',
        startAt: '2025-02-15T10:00:00Z',
        endAt: '2025-02-15T11:00:00Z',
        status: 'ACTIVE',
      };
      mockFetch.mockResolvedValueOnce({ ok: true, json: async () => reservation });

      const result = await api.createReservation('t', 'res1', reservation.startAt, reservation.endAt);

      expect(result).toEqual(reservation);
    });

    it('throws when backend rejects (e.g. solapamiento)', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'El recurso ya está reservado en ese horario' }),
      });

      await expect(
        api.createReservation('t', 'res1', '2025-02-15T10:00:00Z', '2025-02-15T11:00:00Z')
      ).rejects.toThrow();
    });
  });
});
