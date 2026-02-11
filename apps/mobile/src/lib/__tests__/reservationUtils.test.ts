import { rangesOverlap, overlapsExistingReservations } from '../reservationUtils';

describe('reservationUtils', () => {
  describe('rangesOverlap', () => {
    it('returns true when ranges overlap', () => {
      expect(rangesOverlap('2025-02-10T09:00:00Z', '2025-02-10T10:00:00Z', '2025-02-10T09:30:00Z', '2025-02-10T11:00:00Z')).toBe(true);
      expect(rangesOverlap('2025-02-10T09:30:00Z', '2025-02-10T11:00:00Z', '2025-02-10T09:00:00Z', '2025-02-10T10:00:00Z')).toBe(true);
      expect(rangesOverlap('2025-02-10T09:00:00Z', '2025-02-10T11:00:00Z', '2025-02-10T09:30:00Z', '2025-02-10T10:00:00Z')).toBe(true);
    });

    it('returns false when ranges do not overlap', () => {
      expect(rangesOverlap('2025-02-10T09:00:00Z', '2025-02-10T10:00:00Z', '2025-02-10T10:00:00Z', '2025-02-10T11:00:00Z')).toBe(false);
      expect(rangesOverlap('2025-02-10T10:00:00Z', '2025-02-10T11:00:00Z', '2025-02-10T09:00:00Z', '2025-02-10T10:00:00Z')).toBe(false);
      expect(rangesOverlap('2025-02-10T09:00:00Z', '2025-02-10T10:00:00Z', '2025-02-10T11:00:00Z', '2025-02-10T12:00:00Z')).toBe(false);
    });

    it('accepts numeric timestamps', () => {
      const a = new Date('2025-02-10T09:00:00Z').getTime();
      const b = new Date('2025-02-10T10:00:00Z').getTime();
      const c = new Date('2025-02-10T09:30:00Z').getTime();
      const d = new Date('2025-02-10T11:00:00Z').getTime();
      expect(rangesOverlap(a, b, c, d)).toBe(true);
    });
  });

  describe('overlapsExistingReservations', () => {
    it('returns true when new range overlaps an active reservation', () => {
      const reservations = [
        { startAt: '2025-02-10T09:00:00Z', endAt: '2025-02-10T10:00:00Z', status: 'ACTIVE' },
      ];
      expect(overlapsExistingReservations('2025-02-10T09:30:00Z', '2025-02-10T10:30:00Z', reservations)).toBe(true);
    });

    it('returns false when new range does not overlap any active reservation', () => {
      const reservations = [
        { startAt: '2025-02-10T09:00:00Z', endAt: '2025-02-10T10:00:00Z', status: 'ACTIVE' },
      ];
      expect(overlapsExistingReservations('2025-02-10T10:00:00Z', '2025-02-10T11:00:00Z', reservations)).toBe(false);
    });

    it('ignores cancelled reservations', () => {
      const reservations = [
        { startAt: '2025-02-10T09:00:00Z', endAt: '2025-02-10T10:00:00Z', status: 'CANCELLED' },
      ];
      expect(overlapsExistingReservations('2025-02-10T09:30:00Z', '2025-02-10T10:30:00Z', reservations)).toBe(false);
    });
  });
});
