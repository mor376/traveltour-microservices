package com.traveltour.booking.client.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record TourResponse(
        Long id,
        String name,
        String destination,
        String description,
        Integer durationDays,
        BigDecimal price,
        Integer availableSeats,
        LocalDate startDate,
        LocalDate endDate,
        String status) {
}
