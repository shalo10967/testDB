package com.testdb.reservation;

import com.testdb.resource.Resource;
import com.testdb.resource.ResourceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReservationService {

    private static final int SLOT_MINUTES = 30;

    private final ReservationRepository reservationRepository;
    private final ResourceRepository resourceRepository;

    public ReservationService(ReservationRepository reservationRepository,
                             ResourceRepository resourceRepository) {
        this.reservationRepository = reservationRepository;
        this.resourceRepository = resourceRepository;
    }

    @Transactional
    public Reservation create(String userId, CreateReservationRequest request) {
        if (!request.getStartAt().isBefore(request.getEndAt())) {
            throw new ReservationException("La hora de fin debe ser posterior a la de inicio");
        }
        Resource resource = resourceRepository.findById(request.getResourceId())
                .orElseThrow(() -> new ReservationException("Recurso no encontrado"));
        if (!resource.isEnabled()) {
            throw new ReservationException("El recurso no está disponible para reservas");
        }
        List<Reservation> overlapping = reservationRepository.findOverlapping(
                request.getResourceId(), request.getStartAt(), request.getEndAt());
        if (!overlapping.isEmpty()) {
            throw new ReservationException("El recurso ya está reservado en ese horario");
        }
        Reservation r = new Reservation();
        r.setResourceId(request.getResourceId());
        r.setUserId(userId);
        r.setStartAt(request.getStartAt());
        r.setEndAt(request.getEndAt());
        r.setStatus(ReservationStatus.ACTIVE);
        return reservationRepository.save(r);
    }

    public Reservation cancel(String reservationId, String userId) {
        Reservation r = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ReservationException("Reserva no encontrada"));
        if (!r.getUserId().equals(userId)) {
            throw new ReservationException("No puedes cancelar esta reserva");
        }
        if (r.getStatus() == ReservationStatus.CANCELLED) {
            throw new ReservationException("La reserva ya está cancelada");
        }
        r.setStatus(ReservationStatus.CANCELLED);
        return reservationRepository.save(r);
    }

    public List<TimeSlotDto> getAvailableSlots(String resourceId, Instant from, Instant to) {
        if (!from.isBefore(to)) {
            return List.of();
        }
        Resource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new ReservationException("Recurso no encontrado"));
        if (!resource.isEnabled()) {
            return List.of();
        }
        List<Reservation> active = reservationRepository
                .findByResourceIdAndStatus(resourceId, ReservationStatus.ACTIVE);
        List<Reservation> inRange = active.stream()
                .filter(res -> res.getEndAt().isAfter(from) && res.getStartAt().isBefore(to))
                .sorted((a, b) -> a.getStartAt().compareTo(b.getStartAt()))
                .collect(Collectors.toList());

        List<TimeSlotDto> slots = new ArrayList<>();
        Instant slotStart = roundToSlot(from, true);
        Instant slotEnd = roundToSlot(to, false);
        Instant current = slotStart;
        int slotMinutes = SLOT_MINUTES;
        while (current.plusSeconds(slotMinutes * 60L).isBefore(slotEnd) || current.plusSeconds(slotMinutes * 60L).equals(slotEnd)) {
            final Instant slotStartCur = current;
            Instant endSlot = current.plusSeconds(slotMinutes * 60L);
            final Instant endSlotFinal = endSlot;
            if (!endSlot.isAfter(to)) {
                boolean free = inRange.stream().noneMatch(res ->
                        slotStartCur.isBefore(res.getEndAt()) && endSlotFinal.isAfter(res.getStartAt()));
                if (free && !slotStartCur.isBefore(from) && !endSlotFinal.isAfter(to)) {
                    slots.add(new TimeSlotDto(slotStartCur, endSlotFinal));
                }
            }
            current = current.plusSeconds(slotMinutes * 60L);
        }
        return slots;
    }

    /** Rounds instant to 30-minute slot boundary; roundDown = start of slot, else end. */
    private static Instant roundToSlot(Instant instant, boolean roundDown) {
        long slotSeconds = SLOT_MINUTES * 60L;
        long epochSec = instant.getEpochSecond();
        long nano = instant.getNano();
        // Treat as already on boundary if no sub-minute part
        if (epochSec % slotSeconds == 0 && nano == 0) {
            return instant;
        }
        long truncated = (epochSec / slotSeconds) * slotSeconds;
        if (roundDown) {
            return Instant.ofEpochSecond(truncated, 0);
        }
        return Instant.ofEpochSecond(truncated + slotSeconds, 0);
    }

    public static class TimeSlotDto {
        private final Instant start;
        private final Instant end;

        public TimeSlotDto(Instant start, Instant end) {
            this.start = start;
            this.end = end;
        }

        public Instant getStart() {
            return start;
        }

        public Instant getEnd() {
            return end;
        }
    }
}
