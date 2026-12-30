package com.traveltour.tour.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "tour_booking_cancellations")
public class TourBookingCancellation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "event_id", nullable = false, unique = true)
    private UUID eventId;

    @Column(name = "booking_id", nullable = false, unique = true)
    private Long bookingId;

    @Column(name = "tour_id", nullable = false)
    private Long tourId;

    @Column(name = "participant_count", nullable = false)
    private int participantCount;

    @Column(name = "travel_date", nullable = false)
    private LocalDate travelDate;

    @Column(name = "customer_email", nullable = false)
    private String customerEmail;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected TourBookingCancellation() {
    }

    public TourBookingCancellation(
            UUID eventId, Long bookingId, Long tourId, int participantCount,
            LocalDate travelDate, String customerEmail, Instant createdAt) {
        this.eventId = eventId;
        this.bookingId = bookingId;
        this.tourId = tourId;
        this.participantCount = participantCount;
        this.travelDate = travelDate;
        this.customerEmail = customerEmail;
        this.createdAt = createdAt;
    }

    public UUID getEventId() { return eventId; }
    public Long getBookingId() { return bookingId; }
}
