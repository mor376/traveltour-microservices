package com.traveltour.tour.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

public record TourRequest(
        @NotBlank @Size(max = 150) String name,
        @NotBlank @Size(max = 100) String destination,
        Long categoryId,
        Long destinationId,
        @Size(max = 2000) String description,
        @Size(max = 10000) String itinerary,
        @NotNull @Min(1) Integer durationDays,
        @NotNull @DecimalMin("0.0") BigDecimal price,
        @NotNull @Min(0) Integer availableSeats,
        @NotNull LocalDate startDate,
        @NotNull LocalDate endDate,
        @Size(max = 20) String status) {

    public TourRequest(
            String name,
            String destination,
            String description,
            Integer durationDays,
            BigDecimal price,
            Integer availableSeats,
            LocalDate startDate,
            LocalDate endDate) {
        this(name, destination, null, null, description, null, durationDays, price,
                availableSeats, startDate, endDate, "ACTIVE");
    }
}
