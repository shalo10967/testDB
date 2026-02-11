/**
 * Comprueba si dos intervalos de tiempo (ISO o timestamps) se solapan.
 * Dos intervalos se solapan si (startA < endB) y (endA > startB).
 */
export function rangesOverlap(
  startA: string | number,
  endA: string | number,
  startB: string | number,
  endB: string | number
): boolean {
  const a = typeof startA === 'string' ? new Date(startA).getTime() : startA;
  const b = typeof endA === 'string' ? new Date(endA).getTime() : endA;
  const c = typeof startB === 'string' ? new Date(startB).getTime() : startB;
  const d = typeof endB === 'string' ? new Date(endB).getTime() : endB;
  return a < d && b > c;
}

/**
 * Indica si un nuevo intervalo [newStart, newEnd] solapa con alguna reserva activa.
 */
export function overlapsExistingReservations(
  newStart: string,
  newEnd: string,
  reservations: { startAt: string; endAt: string; status?: string }[]
): boolean {
  const active = reservations.filter((r) => r.status !== 'CANCELLED');
  return active.some((r) => rangesOverlap(newStart, newEnd, r.startAt, r.endAt));
}
