package com.testdb.resource;

import com.testdb.reservation.ReservationRepository;
import com.testdb.reservation.ReservationStatus;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ResourceService {

    private final ResourceRepository resourceRepository;
    private final ReservationRepository reservationRepository;

    public ResourceService(ResourceRepository resourceRepository,
                          ReservationRepository reservationRepository) {
        this.resourceRepository = resourceRepository;
        this.reservationRepository = reservationRepository;
    }

    public List<ResourceDto> findAll(String search) {
        List<Resource> list = search != null && !search.isBlank()
                ? resourceRepository.findByNameIgnoreCaseContaining(search.trim())
                : resourceRepository.findAll();
        Instant now = Instant.now();
        return list.stream()
                .map(r -> toDto(r, now))
                .collect(Collectors.toList());
    }

    public ResourceDto findById(String id) {
        Resource r = resourceRepository.findById(id)
                .orElseThrow(() -> new ResourceException("Recurso no encontrado"));
        return toDto(r, Instant.now());
    }

    private ResourceDto toDto(Resource r, Instant now) {
        boolean available = r.isEnabled() && !isOccupied(r.getId(), now);
        return new ResourceDto(r.getId(), r.getName(), r.getType().name(), r.isEnabled(), available);
    }

    private boolean isOccupied(String resourceId, Instant at) {
        return !reservationRepository.findOverlapping(resourceId, at, at.plusSeconds(1)).isEmpty();
    }

    public static class ResourceDto {
        private final String id;
        private final String name;
        private final String type;
        private final boolean enabled;
        private final boolean available;

        public ResourceDto(String id, String name, String type, boolean enabled, boolean available) {
            this.id = id;
            this.name = name;
            this.type = type;
            this.enabled = enabled;
            this.available = available;
        }

        public String getId() {
            return id;
        }

        public String getName() {
            return name;
        }

        public String getType() {
            return type;
        }

        public boolean isEnabled() {
            return enabled;
        }

        public boolean isAvailable() {
            return available;
        }
    }
}
