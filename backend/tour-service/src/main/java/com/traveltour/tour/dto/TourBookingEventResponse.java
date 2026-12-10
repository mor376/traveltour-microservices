package com.traveltour.tour.dto;

import com.traveltour.tour.entity.TourBookingEvent;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record TourBookingEventResponse(
        Long id,
        UUID eventId,
        Long bookingId,
        Long tourId,
        int participantCount,
        LocalDate travelDate,
        BigDecimal totalPrice,
        Instant createdAt) {

    public static TourBookingEventResponse from(TourBookingEvent event) {
        return new TourBookingEventResponse(
                event.getId(),
                event.getEventId(),
                event.getBookingId(),
                event.getTourId(),
                event.getParticipantCount(),
                event.getTravelDate(),
                event.getTotalPrice(),
                event.getCreatedAt());
    }
}
