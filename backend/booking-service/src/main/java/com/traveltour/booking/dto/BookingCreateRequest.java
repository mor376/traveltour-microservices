package com.traveltour.booking.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record BookingCreateRequest(
        @NotNull @Positive Long tourId,
        @NotBlank @Size(max = 150) String customerName,
        @NotBlank @Email @Size(max = 254) String customerEmail,
        @NotBlank @Size(max = 30) String customerPhone,
        @NotNull @Min(1) Integer participantCount,
        @NotNull LocalDate travelDate) {
}
