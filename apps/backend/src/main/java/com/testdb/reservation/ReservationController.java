package com.testdb.reservation;

import com.testdb.auth.UserPrincipal;
import com.testdb.resource.ResourceRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import java.time.Instant;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class ReservationController {

    private final ReservationService reservationService;
    private final ReservationRepository reservationRepository;
    private final ResourceRepository resourceRepository;

    public ReservationController(ReservationService reservationService,
                                ReservationRepository reservationRepository,
                                ResourceRepository resourceRepository) {
        this.reservationService = reservationService;
        this.reservationRepository = reservationRepository;
        this.resourceRepository = resourceRepository;
    }

    @GetMapping("/reservations")
    public ResponseEntity<List<ReservationDto>> getMyReservations(
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        List<Reservation> list = reservationRepository.findByUserIdOrderByStatusAscStartAtDesc(principal.getUserId());
        List<ReservationDto> dtos = list.stream()
                .map(r -> {
                    String resourceName = resourceRepository.findById(r.getResourceId()).map(res -> res.getName()).orElse(null);
                    return toDto(r, resourceName);
                })
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/resources/{resourceId}/reservations")
    public ResponseEntity<List<ReservationDto>> getResourceReservations(
            @PathVariable String resourceId,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        List<Reservation> list = reservationRepository.findByResourceIdOrderByStartAtDesc(resourceId);
        String resourceName = resourceRepository.findById(resourceId).map(r -> r.getName()).orElse(null);
        List<ReservationDto> dtos = list.stream()
                .map(r -> toDto(r, resourceName))
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/resources/{resourceId}/available-slots")
    public ResponseEntity<List<ReservationService.TimeSlotDto>> getAvailableSlots(
            @PathVariable String resourceId,
            @RequestParam String from,
            @RequestParam String to,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        try {
            Instant fromInst = Instant.parse(from);
            Instant toInst = Instant.parse(to);
            return ResponseEntity.ok(reservationService.getAvailableSlots(resourceId, fromInst, toInst));
        } catch (DateTimeParseException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/reservations")
    public ResponseEntity<ReservationDto> create(
            @Valid @RequestBody CreateReservationRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        Reservation r = reservationService.create(principal.getUserId(), request);
        String resourceName = resourceRepository.findById(r.getResourceId()).map(res -> res.getName()).orElse(null);
        return ResponseEntity.ok(toDto(r, resourceName));
    }

    @PatchMapping("/reservations/{id}/cancel")
    public ResponseEntity<Map<String, String>> cancel(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        Reservation r = reservationService.cancel(id, principal.getUserId());
        String resourceName = resourceRepository.findById(r.getResourceId()).map(res -> res.getName()).orElse(null);
        return ResponseEntity.ok(Map.of(
                "message", "Reserva cancelada",
                "id", r.getId(),
                "resourceName", resourceName != null ? resourceName : ""
        ));
    }

    private static ReservationDto toDto(Reservation r, String resourceName) {
        return new ReservationDto(
                r.getId(),
                r.getResourceId(),
                resourceName,
                r.getUserId(),
                r.getStartAt(),
                r.getEndAt(),
                r.getStatus().name()
        );
    }

    public static class ReservationDto {
        private final String id;
        private final String resourceId;
        private final String resourceName;
        private final String userId;
        private final Instant startAt;
        private final Instant endAt;
        private final String status;

        public ReservationDto(String id, String resourceId, String resourceName, String userId,
                              Instant startAt, Instant endAt, String status) {
            this.id = id;
            this.resourceId = resourceId;
            this.resourceName = resourceName;
            this.userId = userId;
            this.startAt = startAt;
            this.endAt = endAt;
            this.status = status;
        }

        public String getId() { return id; }
        public String getResourceId() { return resourceId; }
        public String getResourceName() { return resourceName; }
        public String getUserId() { return userId; }
        public Instant getStartAt() { return startAt; }
        public Instant getEndAt() { return endAt; }
        public String getStatus() { return status; }
    }
}
