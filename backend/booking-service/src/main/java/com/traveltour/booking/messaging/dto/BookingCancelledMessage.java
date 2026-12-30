package com.traveltour.booking.messaging.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record BookingCancelledMessage(
        UUID eventId,
        Long bookingId,
        Long tourId,
        int participantCount,
        LocalDate travelDate,
        String customerEmail,
        Instant createdAt) {
}
