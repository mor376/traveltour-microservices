package com.traveltour.tour.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(
        name = "tour_booking_events",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_tour_booking_events_booking_id",
                columnNames = "booking_id"))
public class TourBookingEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "event_id", nullable = false, unique = true)
    private UUID eventId;

    @Column(name = "booking_id", nullable = false)
    private Long bookingId;

    @Column(name = "tour_id", nullable = false)
    private Long tourId;

    @Column(name = "participant_count", nullable = false)
    private int participantCount;

    @Column(name = "travel_date", nullable = false)
    private LocalDate travelDate;

    @Column(name = "total_price", nullable = false, precision = 12, scale = 2)
    private BigDecimal totalPrice;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "event_type", nullable = false, length = 20)
    private String eventType;

    protected TourBookingEvent() {
    }

    public TourBookingEvent(
            UUID eventId,
            Long bookingId,
            Long tourId,
            int participantCount,
            LocalDate travelDate,
            BigDecimal totalPrice,
            Instant createdAt) {
        this.eventId = eventId;
        this.bookingId = bookingId;
        this.tourId = tourId;
        this.participantCount = participantCount;
        this.travelDate = travelDate;
        this.totalPrice = totalPrice;
        this.createdAt = createdAt;
        this.eventType = "CREATED";
    }

    public Long getId() {
        return id;
    }

    public UUID getEventId() {
        return eventId;
    }

    public Long getBookingId() {
        return bookingId;
    }

    public Long getTourId() {
        return tourId;
    }

    public int getParticipantCount() {
        return participantCount;
    }

    public LocalDate getTravelDate() {
        return travelDate;
    }

    public BigDecimal getTotalPrice() {
        return totalPrice;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public String getEventType() {
        return eventType;
    }

}
