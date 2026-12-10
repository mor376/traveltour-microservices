package com.traveltour.tour.repository;

import com.traveltour.tour.entity.TourBookingEvent;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TourBookingEventRepository extends JpaRepository<TourBookingEvent, Long> {

    boolean existsByBookingId(Long bookingId);

    List<TourBookingEvent> findByTourIdOrderByCreatedAtDesc(Long tourId);
}
