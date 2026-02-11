package com.testdb.reservation;

import jakarta.validation.constraints.NotNull;

import java.time.Instant;

public class CreateReservationRequest {

    @NotNull(message = "resourceId es obligatorio")
    private String resourceId;

    @NotNull(message = "startAt es obligatorio")
    private Instant startAt;

    @NotNull(message = "endAt es obligatorio")
    private Instant endAt;

    public String getResourceId() {
        return resourceId;
    }

    public void setResourceId(String resourceId) {
        this.resourceId = resourceId;
    }

    public Instant getStartAt() {
        return startAt;
    }

    public void setStartAt(Instant startAt) {
        this.startAt = startAt;
    }

    public Instant getEndAt() {
        return endAt;
    }

    public void setEndAt(Instant endAt) {
        this.endAt = endAt;
    }
}
