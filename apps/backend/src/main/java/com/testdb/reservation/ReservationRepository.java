package com.testdb.reservation;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.time.Instant;
import java.util.List;

public interface ReservationRepository extends MongoRepository<Reservation, String> {

    List<Reservation> findByResourceIdOrderByStartAtDesc(String resourceId);

    List<Reservation> findByUserIdOrderByStatusAscStartAtDesc(String userId);

    List<Reservation> findByResourceIdAndStatus(String resourceId, ReservationStatus status);

    @Query("{ 'resourceId': ?0, 'status': 'ACTIVE', 'startAt': { $lt: ?2 }, 'endAt': { $gt: ?1 } }")
    List<Reservation> findOverlapping(String resourceId, Instant startAt, Instant endAt);
}
