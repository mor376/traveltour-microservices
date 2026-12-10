package com.traveltour.booking.messaging.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record BookingCreatedMessage(
        UUID eventId,
        Long bookingId,
        Long tourId,
        int participantCount,
        LocalDate travelDate,
        BigDecimal totalPrice,
        Instant createdAt) {
}
