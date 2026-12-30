package com.traveltour.tour.repository;

import com.traveltour.tour.entity.TourBookingCancellation;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TourBookingCancellationRepository
        extends JpaRepository<TourBookingCancellation, Long> {
    boolean existsByEventId(UUID eventId);
    boolean existsByBookingId(Long bookingId);
}
