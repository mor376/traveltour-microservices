package com.traveltour.tour.repository;

import com.traveltour.tour.entity.Tour;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TourRepository extends JpaRepository<Tour, Long> {

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
            update Tour tour
            set tour.availableSeats = tour.availableSeats - :participantCount
            where tour.id = :tourId
              and upper(tour.status) = 'ACTIVE'
              and tour.availableSeats >= :participantCount
            """)
    int reserveSeats(@Param("tourId") Long tourId, @Param("participantCount") int participantCount);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
            update Tour tour
            set tour.availableSeats = tour.availableSeats + :participantCount
            where tour.id = :tourId
            """)
    int releaseSeats(@Param("tourId") Long tourId, @Param("participantCount") int participantCount);
}
